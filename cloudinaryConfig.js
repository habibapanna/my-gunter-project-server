const path = require('path');  // Add this line
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "cv_uploads",
    allowed_formats: ["pdf", "doc", "docx"],
    resource_type: "raw",   // for non-image files like PDFs
    type: "upload",         // public upload
    public_id: (req, file) => {
      const fileNameWithoutExt = path.parse(file.originalname).name;
      return `${Date.now()}-${fileNameWithoutExt}`;
    },
  }
  
});

// ✅ Image upload storage (for .jpg, .png, etc.)
const imageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "hero_images",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    resource_type: "image",
    public_id: (req, file) => {
      const fileNameWithoutExt = path.parse(file.originalname).name;
      return `${Date.now()}-${fileNameWithoutExt}`;
    },
  },
});


module.exports = { cloudinary, storage, imageStorage };
