import { model, Schema } from "mongoose";
import { Analysis } from "../types/analysis";

const analysisSchema = new Schema<Analysis>(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    resumeId: { type: Schema.Types.ObjectId, required: true },
    score: { type: Number, required: true },
    summary: { type: String, required: true },
    skills: { type: [String], required: true },
    strengths: { type: [String], required: true },
    weaknesses: { type: [String], required: true },
    recommendations: { type: [String], required: true },
  },
  {
    timestamps: true,
  },
);

export const AnalysisModel = model<Analysis>("Analysis", analysisSchema);
