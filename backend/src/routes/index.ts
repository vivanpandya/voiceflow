import { Router } from "express";

import { MESSAGES } from "../constants/messages.js";
import healthRoutes from "./health.routes.js";
import ttsRoutes from "./tts.routes.js";
import voiceRoutes from "./voice.routes.js";

const router = Router();

router.get("/", (_req, res) => res.json({ success: true, message: MESSAGES.API_RUNNING }));
router.use("/health", healthRoutes);
router.use("/tts", ttsRoutes);
router.use("/voices", voiceRoutes);

export default router;
