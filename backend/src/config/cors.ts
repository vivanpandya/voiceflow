import cors from "cors";
import { env } from "./env.js";
import { AppError } from "../utils/error.js";

const originAllowed = new URL(env.FRONTEND_URL ?? "http://localhost:5173").origin;

export const corsMiddleware = cors({
  origin(origin, callback) {
    if (!origin || origin === originAllowed) return callback(null, true);
    callback(new AppError("Origin is not allowed", 403));
  },
  methods: ["GET", "POST", "OPTIONS"],
  exposedHeaders: ["Retry-After", "Content-Disposition"],
  allowedHeaders: ["Content-Type", "Authorization", "X-VoiceFlow-Adult"],
});
