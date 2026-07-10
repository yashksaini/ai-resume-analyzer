import { ResumeModel } from "../schemas/resume.schema";
import { AppError } from "../utils/ApiError";
import { uploadPdfToCloudinary } from "../utils/cloudinary";
import { logger } from "../utils/logger";
import { extractPdfText } from "../utils/pdf.utils";

interface UploadResumeParams {
  file?: Express.Multer.File;
  userId: string;
}

export const uploadResumeService = async ({
  file,
  userId,
}: UploadResumeParams) => {
  if (!file) {
    throw new AppError("Please upload a PDF file", 400);
  }
  if (file.mimetype !== "application/pdf") {
    throw new AppError("Please upload a PDF file", 400);
  }

  logger.info(`Uploading resume for user: ${userId}`);

  const cloudinaryResponse = await uploadPdfToCloudinary(file.buffer);
  const extractedText = await extractPdfText(file.buffer);

  const resume = await ResumeModel.create({
    userId,
    fileName: file.originalname,
    fileUrl: cloudinaryResponse.secure_url,
    publicId: cloudinaryResponse.public_id,
    extractedText: extractedText,
  });

  return resume;
};
