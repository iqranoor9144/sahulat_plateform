import multer from 'multer';
const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
export const uploadDocs = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => (allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Only JPG, PNG or PDF files up to 5 MB are allowed'))),
}).array('documents', 5);
