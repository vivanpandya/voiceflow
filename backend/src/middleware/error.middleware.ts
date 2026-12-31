import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/error.js";

export const errorMiddleware: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  let status = 500;
  let message = "Internal server error";
  if (error instanceof AppError && error.isOperational) {
    status = error.statusCode;
    message = error.message;
    if (error.retryAfter) res.set("Retry-After", String(error.retryAfter));
  } else if (error?.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large";
  } else if (error?.status >= 400 && error?.status < 500 && typeof error.type === "string") {
    status = error.status;
    message = "Invalid request body";
  }
  if (status >= 500) console.error("API request failed", { method: req.method, status, message });
  res.set("Cache-Control", "no-store").status(status).json({ success: false, message });
};
