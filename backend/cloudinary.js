const cloudinary = require("cloudinary").v2;
const multer = require("multer");

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 10, // matches upload.array("images", 10)
    fields: 20, // text fields in the multipart body
    parts: 40, // files + fields
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG or WEBP images are allowed"));
    }
    cb(null, true);
  },
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

const uploadToCloudinary = (fileBuffer, mimetype = "image/jpeg") => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      `data:${mimetype};base64,${fileBuffer.toString("base64")}`,
      { folder: "ecommerce" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
  });
};

const getCloudinaryPublicId = (imageUrl) => {
  const match = imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
};

const deleteFromCloudinary = async (imageUrl) => {
  const publicId = getCloudinaryPublicId(imageUrl);
  if (!publicId) return null;
  return cloudinary.uploader.destroy(publicId);
};

module.exports = {
  cloudinary,
  upload,
  uploadToCloudinary,
  deleteFromCloudinary,
};
