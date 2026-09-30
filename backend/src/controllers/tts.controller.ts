import type { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/http.js";
import { generateSpeech } from "../services/tts.service.js";

export const generateSpeechController = async (
  req: Request,
  res: Response
) => {
  const audio = await generateSpeech(req.body);

  if (!audio.audioBuffer) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Audio generation failed",
    });
  }

  res.setHeader("Content-Type", audio.contentType);
  res.setHeader(
    "Content-Disposition",
    'inline; filename="voiceflow.mp3"'
  );

  return res.status(HTTP_STATUS.OK).send(audio.audioBuffer);
};