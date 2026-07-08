import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/upload.middleware";
import { uploadResumeController } from "../controllers/resume";

const router = Router();

router.post(
  "/upload",
  authMiddleware,
  upload.single("resume"),
  uploadResumeController,
);

export default router;
