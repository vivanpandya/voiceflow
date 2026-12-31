import type { RequestHandler, Response } from "express";
import { env } from "../config/env.js";
import { getAvailableVoices } from "../services/voice.service.js";
import { selectCatalogVoice, validateSpeechProfile } from "../providers/tts/voice-profile.js";
import { MemoryUsageStore, usageLimits, type UsageStore } from "../usage/budget.js";
import { RedisUsageStore, redisClient } from "../usage/redis-budget.js";
import { clientBucket, deploymentStage, isVercelIngress } from "../usage/client.js";
import { tokenAllowance } from "../providers/tts/gemini-request.js";

const limits = usageLimits(env);
const store = env.RATE_LIMIT_STORE === "memory" ? new MemoryUsageStore(limits)
  : new RedisUsageStore(redisClient(env), "voiceflow:tts:v1:" + deploymentStage(env), limits);

function unavailable(res: Response) {
  res.set("Cache-Control", "no-store").set("Retry-After", "3").status(503).json({
    success: false, message: "Speech usage protection is temporarily unavailable. Please try again.",
  });
}

export function createTtsAdmission(store: UsageStore, hosted: boolean): RequestHandler {
  return async (req, res, next) => {
    validateSpeechProfile(req.body);
    const client = clientBucket(req, hosted);
    if (!client) return unavailable(res);
    const bytes = Buffer.byteLength(req.body.text, "utf8");

    selectCatalogVoice(req.body, await getAvailableVoices());
    let retry: number;
    try {
      retry = await store.evaluate(client, bytes, "reserve", tokenAllowance(req.body));
      if (!Number.isSafeInteger(retry) || retry < 0) throw new Error("Invalid usage decision");
    } catch (error) {
      // A timeout can follow a committed reservation. Never retry or refund it.
      const permissionDenied = error instanceof Error && /\bNOPERM\b/.test(error.message);
      console.warn("TTS usage check unavailable", { reason: permissionDenied ? "redis-permission" : "unconfirmed" });
      return unavailable(res);
    }
    if (retry > 0) {
      res.set("Cache-Control", "no-store").set("Retry-After", String(retry)).status(429).json({
        success: false, message: "Speech usage limit reached. Try a shorter passage or retry later.",
      });
      return;
    }
    next();
  };
}

const configuredAdmission = createTtsAdmission(store, isVercelIngress(env));
export const ttsAdmission: RequestHandler = (req, res, next) => {
  if (env.GEMINI_LIVE !== "true" && env.NODE_ENV !== "test") {
    res.set("Cache-Control", "no-store").status(503).json({ success: false, message: "Speech generation is disabled in this environment." });
    return;
  }
  // Live configuration requires Vercel production and an operator-reviewed country list.
  if (env.GEMINI_LIVE === "true" && !env.GEMINI_ALLOWED_COUNTRIES?.includes(req.get("x-vercel-ip-country") ?? "")) {
    res.set("Cache-Control", "no-store").status(403).json({ success: false, message: "Speech generation is unavailable in your region." });
    return;
  }
  return configuredAdmission(req, res, next);
};
