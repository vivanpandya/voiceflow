import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { acceptsTicket, hostedStage, validSessionKey } from "../security/demo-access.js";

export function createDemoAccess(config: Pick<typeof env, "NODE_ENV" | "VERCEL" | "VERCEL_ENV" | "GEMINI_ALLOWED_COUNTRIES" | "FRONTEND_URL" | "DEMO_SESSION_KEY">): RequestHandler {
  return (req, res, next) => {
    const stage = hostedStage(config.VERCEL, config.VERCEL_ENV);
    if (!stage && config.NODE_ENV !== "production" && !config.VERCEL &&
        ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? "")) return next();
    res.set("Cache-Control", "private, no-store");
    if (!stage || !validSessionKey(config.DEMO_SESSION_KEY) || !config.GEMINI_ALLOWED_COUNTRIES?.length || !config.FRONTEND_URL) {
      res.status(503).json({ success: false, message: "The controlled demonstration is unavailable." });
      return;
    }
    if (!config.GEMINI_ALLOWED_COUNTRIES.includes(req.get("x-vercel-ip-country") ?? "")) {
      res.status(403).json({ success: false, message: "The demonstration is unavailable in your region." });
      return;
    }
    if (!acceptsTicket(req.get("Authorization"), config.DEMO_SESSION_KEY, stage, new URL(config.FRONTEND_URL).origin, Math.floor(Date.now() / 1000))) {
      res.status(401).json({ success: false, message: "Open the invited VoiceFlow workspace to access the API." });
      return;
    }
    next();
  };
}

export const demoAccess = createDemoAccess(env);
