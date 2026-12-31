const router = require('express').Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'dyusdlcp8';
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || 'food_images';
const UPLOAD_FOLDER = 'foodexpress/menu';
const HAS_SIGNED_CREDS = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (HAS_SIGNED_CREDS) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

router.post('/', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Please select an image.' });

  if (HAS_SIGNED_CREDS) {
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: UPLOAD_FOLDER }, (err, data) => (err ? reject(err) : resolve(data)))
        .end(req.file.buffer);
    });
    return res.json({ url: result.secure_url, publicId: result.public_id });
  }

  // Fallback to unsigned Cloudinary preset so uploads work without API secrets
  const form = new FormData();
  const blob = new Blob([req.file.buffer], { type: req.file.mimetype || 'image/jpeg' });
  form.append('file', blob, req.file.originalname || 'upload.jpg');
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('folder', UPLOAD_FOLDER);

  const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const data = await cloudRes.json().catch(() => ({}));
  if (!cloudRes.ok || !data.secure_url) {
    const msg = data?.error?.message || 'Cloudinary upload failed.';
    return res.status(502).json({ message: msg });
  }

  res.json({ url: data.secure_url, publicId: data.public_id });
});

module.exports = router;
