import type { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/http.js";
import { getAvailableVoices } from "../services/voice.service.js";

export const getVoicesController = async (
  _req: Request,
  res: Response
) => {
  const voices = await getAvailableVoices();

  return res.status(HTTP_STATUS.OK).json({
    success: true,
    message: "Available voices retrieved successfully",
    data: voices,
  });
};