import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

export const cloudinaryEnabled = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

if (cloudinaryEnabled()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Uploads a multer memory file. Falls back to local disk when Cloudinary is not configured.
export async function storeFile(file) {
  if (cloudinaryEnabled()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'sahulat/provider-docs', resource_type: 'auto' },
        (err, r) => (err ? reject(err) : resolve({ url: r.secure_url, name: file.originalname }))
      );
      stream.end(file.buffer);
    });
  }
  const dir = path.resolve('uploads');
  fs.mkdirSync(dir, { recursive: true });
  const safe = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  fs.writeFileSync(path.join(dir, safe), file.buffer);
  return { url: `/uploads/${safe}`, name: file.originalname };
}
