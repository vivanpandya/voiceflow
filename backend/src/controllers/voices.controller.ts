import type { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/http.js";
import { getAvailableVoices } from "../services/voice.service.js";

import { getVoicesValidator } from "../validators/voice.validator.js";

export const getVoicesController = async (
  req: Request,
  res: Response
) => {
  const query = getVoicesValidator.safeParse(req.query);
  if (!query.success) return res.status(400).json({ success: false, message: "Invalid language filter" });
  const voices = await getAvailableVoices();

  return res.status(HTTP_STATUS.OK).json({
    success: true,
    message: "Available voices retrieved successfully",
    data: query.data.language ? voices.filter(voice => voice.language === query.data.language) : voices,
  });
};
