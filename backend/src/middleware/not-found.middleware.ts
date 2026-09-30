import type { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/http.js";
import { MESSAGES } from "../constants/messages.js";

export const notFoundMiddleware = (
  _req: Request,
  res: Response
) => {
  return res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    message: MESSAGES.NOT_FOUND,
  });
};