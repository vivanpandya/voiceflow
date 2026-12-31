import { Router, type RequestHandler } from "express";

import { generateSpeechController } from "../controllers/tts.controller.js";
import { ttsAdmission } from "../middleware/tts-admission.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";
import { generateTTSValidator } from "../validators/tts.validator.js";

const requireAdultAcknowledgment: RequestHandler = (req, res, next) => {
  if (req.get("X-VoiceFlow-Adult") !== "1") {
    res.set("Cache-Control", "no-store").status(403).json({ success: false, message: "Confirm that you are at least 18 before generating speech." });
    return;
  }
  next();
};

export function createTtsRouter(admission: RequestHandler) {
  const router = Router();
  router.post("/", validate(generateTTSValidator), requireAdultAcknowledgment, admission, asyncHandler(generateSpeechController));
  return router;
}

export default createTtsRouter(ttsAdmission);
