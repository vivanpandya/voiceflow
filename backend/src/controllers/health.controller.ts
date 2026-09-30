import type { Request, Response } from "express";

import { HTTP_STATUS } from "../constants/http.js";
import { MESSAGES } from "../constants/messages.js";

export const healthController = (
  _req: Request,
  res: Response
) => {
  return res.status(HTTP_STATUS.OK).json({
    success: true,
    message: MESSAGES.SERVER_RUNNING,
  });
};