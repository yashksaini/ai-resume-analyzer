import { uploadResumeService } from "../services/resume.service";
import { catchAsync } from "../utils/catchAsync";
import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";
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
