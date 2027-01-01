/**
 * Startup environment validator for the CraveBite backend API.
 * Logs configuration status using booleans ONLY — never prints secret values.
 */
function validateEnv() {
  const errors = [];
  const warnings = [];

  const mongoUri = (process.env.MONGO_URI || '').trim();
  if (!mongoUri) {
    errors.push('MONGO_URI is required.');
  } else if (!/^mongodb(\+srv)?:\/\//i.test(mongoUri)) {
    errors.push('MONGO_URI must start with mongodb:// or mongodb+srv://.');
  }

  const jwtSecret = (process.env.JWT_SECRET || '').trim();
  if (!jwtSecret) {
    warnings.push(
      'JWT_SECRET is not set. /api/auth/login and /api/auth/register will return 503 until configured.'
    );
  } else if (jwtSecret.length < 32) {
    warnings.push('JWT_SECRET is shorter than 32 characters; use a strong random secret in production.');
  }

  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    errors.push('PORT must be a valid TCP port number (1-65535).');
  }

  const hasCloudinarySigned = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
  const hasMsg91 = Boolean((process.env.MSG91_AUTH_KEY || '').trim());
  const hasMsg91Template = Boolean((process.env.MSG91_TEMPLATE_ID || '').trim());

  if (process.env.REQUIRE_ADMIN_AUTH === 'true' && !jwtSecret) {
    errors.push('JWT_SECRET is required when REQUIRE_ADMIN_AUTH=true.');
  }

  if (hasMsg91 && !hasMsg91Template) {
    warnings.push('MSG91_TEMPLATE_ID is not set. Add your approved MSG91 OTP template ID for SMS delivery.');
  }

  if (errors.length > 0) {
    console.error('[ENV] Configuration validation failed:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  for (const warn of warnings) {
    console.warn(`[ENV] Warning: ${warn}`);
  }

  console.log(
    `[ENV] OK | port=${port} | mongo=configured | jwt=${jwtSecret ? 'configured' : 'missing'} | msg91=${hasMsg91 ? 'configured' : 'missing'} | msg91Template=${hasMsg91Template ? 'configured' : 'missing'} | cloudinary=${hasCloudinarySigned ? 'signed' : 'unsigned-preset'} | adminAuth=${process.env.REQUIRE_ADMIN_AUTH === 'true' ? 'enforced' : 'compatibility'}`
  );
}

module.exports = { validateEnv };
