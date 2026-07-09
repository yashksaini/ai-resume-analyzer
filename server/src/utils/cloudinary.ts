import { UploadApiErrorResponse } from "cloudinary";
import cloudinary from "../config/cloudinary";
import streamifier from "streamifier";

export const uploadPdfToCloudinary = (
  fileBuffer: Buffer,
): Promise<UploadApiErrorResponse> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "ai-resume-analyzer",
        resource_type: "raw",
      },
      (error: any, result: any) => {
        if (error) {
          return reject(error);
        }
        if (!result) {
          return reject(new Error("File upload failed"));
        }
        resolve(result);
      },
    );

    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

export const deleteFileFromCloudinary = async (publicId: string) => {
  return await cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
  });
};
