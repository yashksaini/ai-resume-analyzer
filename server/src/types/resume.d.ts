import { Types } from "mongoose";

export type Resume = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;

  fileUrl: string;
  fileName: string;
  publicId: string;
  extractedText: string;

  createdAt: Date;
  updatedAt: Date;
};
