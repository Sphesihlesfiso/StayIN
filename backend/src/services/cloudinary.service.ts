import cloudinary from "../config/cloudinary";
import { UploadApiResponse } from "cloudinary";

export const uploadImage = (
  buffer: Buffer
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "stay-in/properties",
        resource_type: "image",
      },
      (error, result) => {

        if (error) {
          console.error("Cloudinary error:", error);
          return reject(error);
        }

        if (!result) {
          return reject(new Error("Cloudinary returned no result"));
        }

        console.log("Image uploaded successfully!");
        console.log("URL:", result.secure_url);
        console.log("Public ID:", result.public_id);

        resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
};