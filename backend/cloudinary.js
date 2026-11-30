const cloudinary = require('cloudinary').v2;
const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage });

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET,
});

const uploadToCloudinary = (fileBuffer, mimetype = 'image/jpeg') => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload(
            `data:${mimetype};base64,${fileBuffer.toString('base64')}`,
            { folder: 'ecommerce' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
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