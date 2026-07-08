import { Router } from "express";
import authRoutes from "./auth.routes";
import { generalApiRateLimit } from "../middlewares/ratelimit.middleware";
const router = Router();
router.use(generalApiRateLimit);

router.use("/auth", authRoutes);

export default router;
