import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_SECRET_KEY!,
  secure: true,
});
console.log("Cloudinary initialized:", {
  configured: !!process.env.CLOUDINARY_CLOUD_NAME,
  uploaderExists: !!cloudinary.uploader,
});
export default cloudinary;