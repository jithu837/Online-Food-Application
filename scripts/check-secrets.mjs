/**
 * Automated secret & tracked-.env scanner for CI and pre-commit hooks.
 * Prints ONLY file path, line number, and rule name — NEVER secret values!
 * Usage:
 *   node scripts/check-secrets.mjs           # scan all tracked files
 *   node scripts/check-secrets.mjs --staged  # scan only staged files
 */
import fs from 'fs';
import { execSync } from 'child_process';

const RULES = [
  { name: 'google_api_key', re: /AIza[0-9A-Za-z\-_]{30,}/ },
  { name: 'mongodb_uri_with_creds', re: /mongodb(\+srv)?:\/\/[^/\s'"]+:[^@\s'"]+@/i },
  { name: 'sql_uri_with_creds', re: /(mysql|postgres(?:ql)?):\/\/[^/\s'"]+:[^@\s'"]+@/i },
  { name: 'cloudinary_url_secret', re: /cloudinary:\/\/[0-9]+:[^@\s'"]+@/i },
  { name: 'razorpay_key', re: /rzp_(live|test)_[0-9A-Za-z]{10,}/ },
  { name: 'stripe_secret_key', re: /sk_(live|test)_[0-9A-Za-z]{16,}/ },
  { name: 'aws_access_key', re: /AKIA[0-9A-Z]{16}/ },
  { name: 'private_key_block', re: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'github_token', re: /gh[pousr]_[0-9A-Za-z]{20,}/ },
  { name: 'firebase_service_account', re: /"type"\s*:\s*"service_account"/ },
  { name: 'hardcoded_jwt_secret', re: /JWT_SECRET\s*[:=]\s*['"](?!change_this|your_)[^'"$]{8,}['"]/ },
];

const stagedOnly = process.argv.includes('--staged');
const cmd = stagedOnly
  ? 'git diff --cached --name-only --diff-filter=ACM'
  : 'git ls-files';

const files = execSync(cmd, { encoding: 'utf8' })
  .split(/\r?\n/)
  .map((s) => s.trim())
  .filter(Boolean);

const issues = [];

for (const file of files) {
  if (/(^|\/)\.env($|\.)/.test(file) && !file.endsWith('.env.example')) {
    issues.push({ file, line: 0, rule: 'tracked_env_file' });
    continue;
  }
  if (/firebase-adminsdk.*\.json$|serviceAccount.*\.json$|\.(pem|key|p12)$/i.test(file)) {
    issues.push({ file, line: 0, rule: 'tracked_private_credential_file' });
    continue;
  }
  if (/\.(png|jpg|jpeg|webp|gif|ttf|otf|woff2?|ico|zip|mp4|lock)$/i.test(file) || file.endsWith('package-lock.json')) {
    continue;
  }
  if (!fs.existsSync(file)) continue;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const rule of RULES) {
      if (rule.re.test(line)) {
        issues.push({ file, line: idx + 1, rule: rule.name });
      }
    }
  });
}

if (issues.length > 0) {
  console.error(`[SECURITY] Blocked: ${issues.length} potential secret/credential issue(s) found:`);
  for (const item of issues) {
    console.error(`  - [${item.rule}] ${item.file}${item.line ? `:${item.line}` : ''}`);
  }
  process.exit(1);
}

console.log(`[SECURITY] OK — scanned ${files.length} file(s), 0 secret issues found.`);
