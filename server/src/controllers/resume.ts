import { uploadResumeService } from "../services/resume.service";
import { catchAsync } from "../utils/catchAsync";
import { Request, Response } from "express";
import { logger } from "../utils/logger";
import { ResumeModel } from "../schemas/resume.schema";
import { Types } from "mongoose";
import { AppError } from "../utils/ApiError";
import { deleteFileFromCloudinary } from "../utils/cloudinary";
import { analyzeResume } from "../services/analyseResume.service";
import { ResumeAnalysisSchema } from "../validations/analysis.validation";
import { AnalysisModel } from "../schemas/analysis.schema";
export const uploadResumeController = catchAsync(
  async (req: Request, res: Response) => {
    const { userId } = (req as any).user;

    logger.info(`User uploaded resume: ${userId}`);

    const resume = await uploadResumeService({
      file: req.file,
      userId,
    });

    res.status(201).json({
      success: true,
      message: "Resume uploaded successfully",
      data: { resume },
    });
  },
);

export const getResumesController = catchAsync(
  async (req: Request, res: Response) => {
    const { userId } = (req as any).user;

    const resumes = await ResumeModel.aggregate([
      { $match: { userId: new Types.ObjectId(userId) } },
      {
        $project: {
          id: "$_id",
          _id: 0,
          fileName: 1,
          fileUrl: 1,
          createdAt: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      message: "Resumes found",
      data: { resumes },
    });
  },
);

export const getResumeController = catchAsync(
  async (req: Request, res: Response) => {
    const { userId } = (req as any).user;
    const { resumeId } = req.params;

    const resumes = await ResumeModel.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          _id: new Types.ObjectId(resumeId as string),
        },
      },
      {
        $project: {
          id: "$_id",
          _id: 0,
          fileName: 1,
          fileUrl: 1,
          createdAt: 1,
        },
      },
    ]);

    const resume = resumes[0];

    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Resume found",
      data: { resume },
    });
  },
);

export const deleteResumeController = catchAsync(
  async (req: Request, res: Response) => {
    const { userId } = (req as any).user;
    const { resumeId } = req.params;

    const resume = await ResumeModel.findOne({
      _id: resumeId,
      userId,
    });
    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    await deleteFileFromCloudinary(resume.publicId);

    await ResumeModel.deleteOne({
      _id: resume._id,
    });
    logger.info(`Resume deleted: ${resume.fileName} by user: ${userId}`);

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    });
  },
);

export const getResumeAnalysisController = catchAsync(
  async (req: Request, res: Response) => {
    const { userId } = (req as any).user;
    const { resumeId } = req.params;

    const existingAnalysis = await AnalysisModel.findOne({ resumeId });

    if (existingAnalysis) {
      res.status(200).json({
        success: true,
        message: "Analysis found",
        data: {
          analysis: existingAnalysis,
        },
      });
      return;
    }

    const resume = await ResumeModel.findOne({
      _id: resumeId,
      userId,
    });

    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    const analysis = await analyzeResume(resume.extractedText);

    const validated = ResumeAnalysisSchema.parse(analysis);

    // Save analysis
    const createdAnalysis = await AnalysisModel.create({
      userId,
      resumeId: new Types.ObjectId(resumeId as string),
      score: validated.score,
      summary: validated.summary,
      skills: validated.skills,
      strengths: validated.strengths,
      weaknesses: validated.weaknesses,
      recommendations: validated.recommendations,
    });

    res.status(200).json({
      success: true,
      message: "Analysis completed",
      data: {
        analysis: createdAnalysis,
      },
    });
  },
);
