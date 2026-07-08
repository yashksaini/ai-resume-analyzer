import { Router } from "express";
import authRoutes from "./auth.routes";
import resumeRoutes from "./resume.routes";
import { generalApiRateLimit } from "../middlewares/ratelimit.middleware";
import cloudinary from "../config/cloudinary";
const router = Router();
router.use(generalApiRateLimit);

router.use("/auth", authRoutes);

router.get("/cloudinary-test", async (_req, res) => {
  const result = await cloudinary.api.ping();
  res.json(result);
});
router.use("/resume", resumeRoutes);

export default router;
