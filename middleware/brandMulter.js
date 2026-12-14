
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "chronix/brands",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],

        public_id: (req, file) => {
            return Date.now() + "-" +
                Math.round(Math.random() * 1E9);
        }
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed"), false);
    }
};

const brandUpload = multer({
    storage,
    fileFilter
});

export default brandUpload;
