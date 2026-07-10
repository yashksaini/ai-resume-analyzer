import { Types } from "mongoose";

export type Analysis = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  resumeId: Types.ObjectId;
  score: number;
  summary: string;

  skills: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];

  createdAt: Date;
  updatedAt: Date;
};
