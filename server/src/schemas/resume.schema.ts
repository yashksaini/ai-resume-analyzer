import { model, Schema } from "mongoose";
import { Resume } from "../types/resume";

const resumeSchema = new Schema<Resume>(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    extractedText: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

export const ResumeModel = model<Resume>("Resume", resumeSchema);
