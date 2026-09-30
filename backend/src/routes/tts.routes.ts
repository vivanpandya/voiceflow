import { Router } from "express";

import { generateSpeechController } from "../controllers/tts.controller.js";
import { ttsRateLimiter } from "../middleware/rate-limit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";
import { generateTTSValidator } from "../validators/tts.validator.js";

const router = Router();

router.post(
  "/",
  ttsRateLimiter,
  validate(generateTTSValidator),
  asyncHandler(generateSpeechController)
);

export default router;