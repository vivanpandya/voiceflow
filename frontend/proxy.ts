import { createHash, timingSafeEqual } from "node:crypto";
import { next } from "@vercel/functions";
import { hostedStage, issueTicket, reviewedCountries, validSessionKey } from "../backend/src/security/demo-access.ts";

const privateHeaders = { "Cache-Control": "private, no-store", "Vary": "Authorization", "X-Content-Type-Options": "nosniff" };

export default function proxy(request: Request) {
  const stage = hostedStage(process.env.VERCEL, process.env.VERCEL_ENV);
  const key = process.env.DEMO_SESSION_KEY;
  const hashes = process.env.DEMO_INVITE_HASHES?.split(",") ?? [];
  const countries = reviewedCountries(process.env.GEMINI_ALLOWED_COUNTRIES);
  if (!stage || !validSessionKey(key) || !hashes.length || !hashes.every(hash => /^[a-f0-9]{64}$/.test(hash)) || !countries.length) {
    return new Response("The demonstration is unavailable.", { status: 503, headers: privateHeaders });
  }
  if (!countries.includes(request.headers.get("x-vercel-ip-country") ?? "")) {
    return new Response("The demonstration is unavailable in your region.", { status: 403, headers: privateHeaders });
  }
  const authorization = request.headers.get("Authorization");
  const encoded = /^Basic ([A-Za-z0-9+/=]{1,160})$/i.exec(authorization ?? "")?.[1];
  const credentials = encoded ? Buffer.from(encoded, "base64").toString("utf8") : "";
  const invite = /^demo:([A-Za-z0-9_-]{43})$/.exec(credentials)?.[1];
  const digest = invite && createHash("sha256").update(invite).digest();
  if (!digest || !hashes.some(hash => timingSafeEqual(digest, Buffer.from(hash, "hex")))) {
    return new Response("Use the demo username and your private invitation code.", { status: 401,
      headers: { ...privateHeaders, "WWW-Authenticate": 'Basic realm="VoiceFlow invitation", charset="UTF-8"' } });
  }
  const url = new URL(request.url);
  if (url.pathname === "/demo/session") {
    if (request.method !== "POST" || request.headers.get("Origin") !== url.origin || request.headers.get("X-VoiceFlow-Session") !== "1") {
      return new Response("Use the VoiceFlow workspace to start a session.", { status: 403, headers: privateHeaders });
    }
    const token = issueTicket(key, stage, url.origin, Math.floor(Date.now() / 1000) + 300);
    return Response.json({ token }, { headers: privateHeaders });
  }
  const downstream = new Headers(request.headers);
  downstream.delete("Authorization");
  return next({ headers: privateHeaders, request: { headers: downstream } });
}
