import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/upload.middleware";
import {
  deleteResumeController,
  getResumeAnalysisController,
  getResumeController,
  getResumesController,
  uploadResumeController,
} from "../controllers/resume";

const router = Router();

router.post(
  "/upload",
  authMiddleware,
  upload.single("resume"),
  uploadResumeController,
);

router.get("/", authMiddleware, getResumesController);
router.delete("/:resumeId", authMiddleware, deleteResumeController);
router.get("/:resumeId", authMiddleware, getResumeController);
router.get("/analysis/:resumeId", authMiddleware, getResumeAnalysisController);

export default router;
