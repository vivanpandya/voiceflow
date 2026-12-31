import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { ipKeyGenerator } from "express-rate-limit";
import type { Request } from "express";
import type { env } from "../config/env.js";

export function deploymentStage(config: typeof env) {
  return config.VERCEL === "1" ? config.VERCEL_ENV! : config.NODE_ENV;
}

export function isVercelIngress(config: typeof env) {
  return config.VERCEL === "1" && (config.VERCEL_ENV === "preview" || config.VERCEL_ENV === "production");
}

export function clientBucket(req: Pick<Request, "headers" | "socket">, hosted: boolean) {
  // Direct Vercel ingress supplies one overwritten address. An ambiguous chain
  // or missing address cannot safely identify a billable caller.
  const raw = hosted ? req.headers["x-forwarded-for"] : req.socket.remoteAddress;
  if (typeof raw !== "string" || raw.includes("%") || !isIP(raw.trim())) return undefined;
  const normalized = ipKeyGenerator(raw.trim(), 56);
  return createHash("sha256").update(normalized).digest("hex");
}
