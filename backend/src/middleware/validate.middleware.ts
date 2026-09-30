import type { RequestHandler } from "express";
import type { ZodType } from "zod";

import { HTTP_STATUS } from "../constants/http.js";

export const validate = (
  schema: ZodType
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
    }

    req.body = result.data;

    next();
  };
};