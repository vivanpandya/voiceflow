import "dotenv/config";
import { z } from "zod";

import { reviewedCountries } from "../security/demo-access.js";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  FRONTEND_URL: z.url({ protocol: /^https?$/ }).optional(),
  GEMINI_TTS_MODEL: z.literal("gemini-3.8-flash-tts").default("gemini-3.8-flash-tts"),
  GEMINI_API_KEY: z.string().min(1).max(8192).regex(/^[!-~]+$/).optional(),
  GEMINI_LIVE: z.enum(["true", "false"]).default("false"),
  GEMINI_ALLOWED_COUNTRIES: z.string().transform(reviewedCountries).refine(codes => codes.length > 0, "Unavailable free-tier region").optional(),
  DEMO_SESSION_KEY: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  RATE_LIMIT_STORE: z.enum(["redis", "memory"]),
  UPSTASH_REDIS_REST_URL: z.url({ protocol: /^https$/ }).refine(value =>
    URL.canParse(value) && new URL(value).origin === value.replace(/\/$/, "")
  ).optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1).optional(),
  VERCEL: z.string().optional(),
  VERCEL_ENV: z.enum(["development", "preview", "production"]).optional(),
  GEMINI_IP_SHORT_MAX: z.coerce.number().int().min(1).max(2).default(2),
  GEMINI_IP_DAILY_MAX: z.coerce.number().int().min(1).max(3).default(3),
  GEMINI_DAILY_BYTES: z.coerce.number().int().min(1).max(16000).default(16000),
}).superRefine((env, ctx) => {
  const hosted = env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "production";
  if (env.VERCEL === "1" && !env.VERCEL_ENV) {
    ctx.addIssue({ code: "custom", path: ["VERCEL_ENV"], message: "Missing deployment environment" });
  }
  if (env.VERCEL_ENV && env.VERCEL !== "1") {
    ctx.addIssue({ code: "custom", path: ["VERCEL"], message: "Missing Vercel platform flag" });
  }
  if ((env.NODE_ENV === "production" || hosted) && env.RATE_LIMIT_STORE !== "redis") {
    ctx.addIssue({ code: "custom", path: ["RATE_LIMIT_STORE"], message: "Deployment requires Redis" });
  }
  if (env.RATE_LIMIT_STORE === "redis" && !(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN)) {
    ctx.addIssue({ code: "custom", path: ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"], message: "Redis requires URL and token" });
  }
  if (env.NODE_ENV === "production" && !env.FRONTEND_URL?.startsWith("https://")) {
    ctx.addIssue({ code: "custom", path: ["FRONTEND_URL"], message: "Production requires an HTTPS frontend origin" });
  }
  if (env.FRONTEND_URL && URL.canParse(env.FRONTEND_URL) && new URL(env.FRONTEND_URL).origin !== env.FRONTEND_URL.replace(/\/$/, "")) {
    ctx.addIssue({ code: "custom", path: ["FRONTEND_URL"], message: "Expected a web origin" });
  }
  if (env.GEMINI_LIVE === "true" && (!env.DEMO_SESSION_KEY || !env.GEMINI_API_KEY || !env.GEMINI_ALLOWED_COUNTRIES?.length || env.NODE_ENV !== "production" ||
      env.RATE_LIMIT_STORE !== "redis" || env.VERCEL !== "1" || env.VERCEL_ENV !== "production")) {
    ctx.addIssue({ code: "custom", path: ["GEMINI_LIVE"], message: "Live synthesis requires Vercel production, the shared Redis ledger, region policy and server credentials" });
  }
});

export function parseEnv(input: NodeJS.ProcessEnv) {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error("Invalid environment variables: " + result.error.issues.map(issue => issue.path.join("/")).join(", "));
  }
  return result.data;
}

export const env = parseEnv(process.env);
