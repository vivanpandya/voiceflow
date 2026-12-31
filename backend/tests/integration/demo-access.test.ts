import express from "express";
import request from "supertest";
import { expect, it, vi } from "vitest";
import { createDemoAccess } from "../../src/middleware/demo-access.middleware.js";
import { issueTicket, reviewedCountries } from "../../src/security/demo-access.js";

const key = "b".repeat(64), origin = "https://review.example";
const config = { NODE_ENV:"production", VERCEL:"1", VERCEL_ENV:"production", FRONTEND_URL:origin, GEMINI_ALLOWED_COUNTRIES:["IN"], DEMO_SESSION_KEY:key } as const;
function instance(overrides = {}) {
  const app = express();
  app.use(createDemoAccess({...config, GEMINI_ALLOWED_COUNTRIES:["IN"], ...overrides}));
  app.use((_req,res) => res.status(200).json({ok:true}));
  return app;
}
const now = () => Math.floor(Date.now()/1000);
const valid = () => "Bearer " + issueTicket(key, "production", origin, now()+120);
it.each(["/api/health","/api/voices","/api/tts"])("requires access for a direct request to %s", async path => {
  const app = instance();
  await request(app).post(path).set("X-Vercel-IP-Country","IN").set("Origin",origin).expect(401);
  await request(app).get(path).set("X-Vercel-IP-Country","IN").set("Authorization",valid()).expect(200).expect("Cache-Control",/no-store/);
});
it.each(["", "DE","GB","CH","ZZ","IN,GB"])("refuses unknown or ineligible geo %#", async country => {
  await request(instance()).get("/api/voices").set("Authorization",valid()).set("X-Vercel-IP-Country",country)
    .set("X-Country","IN").expect(403);
});
it.each([{ VERCEL:undefined, VERCEL_ENV:undefined }, {DEMO_SESSION_KEY:undefined}, {GEMINI_ALLOWED_COUNTRIES:[]},
  {VERCEL_ENV:"development"}, {FRONTEND_URL:undefined}])("fails closed on unavailable hosted configuration %#", async overrides => {
  await request(instance(overrides)).get("/api/voices").set("X-Vercel-IP-Country","IN").set("Authorization",valid()).expect(503);
});
it.each(["expired","future","wrong stage","wrong origin","different key","malformed"])("rejects a %s ticket", async kind => {
  const token = issueTicket(kind === "different key" ? "f".repeat(64) : key, kind === "wrong stage" ? "preview" : "production",
    kind === "wrong origin" ? "https://other.example" : origin, now() + (kind === "expired" ? -1 : kind === "future" ? 600 : 100));
  await request(instance()).get("/api/voices").set("X-Vercel-IP-Country","IN")
    .set("Authorization","Bearer " + (kind === "malformed" ? "invalid" : token)).expect(401);
});
it.each(["IN,GB","CH","DE","AX","RE","CN","ZZ","UK","IN,","in",undefined])("requires a reviewed unpaid region configuration %#", value => {
  expect(reviewedCountries(value)).toEqual([]);
});
it("accepts supported, explicitly selected audience regions", () => {
  expect(reviewedCountries("IN,US,CA")).toEqual(["IN","US","CA"]);
});
it("keeps live-disabled Vercel Preview off even for an authenticated adult", async () => {
  vi.resetModules();
  const settings = { NODE_ENV:"production", VERCEL:"1", VERCEL_ENV:"preview", GEMINI_LIVE:"false", FRONTEND_URL:origin,
    GEMINI_ALLOWED_COUNTRIES:"IN", DEMO_SESSION_KEY:key, RATE_LIMIT_STORE:"redis", UPSTASH_REDIS_REST_URL:"https://fixture.invalid", UPSTASH_REDIS_REST_TOKEN:"fixture" };
  for (const [name,value] of Object.entries(settings)) vi.stubEnv(name,value);
  const external = vi.fn(); vi.stubGlobal("fetch",external);
  try {
    const { default:app } = await import("../../src/app.js");
    const headers = { Authorization:"Bearer " + issueTicket(key,"preview",origin,now()+60), "X-Vercel-IP-Country":"IN" };
    const body = {text:"Hello",voice:"Kore",language:"en-US",pitch:1,rate:1,volume:1};
    await request(app).post("/api/tts").set(headers).send(body).expect(403);
    await request(app).post("/api/tts").set(headers).set("X-VoiceFlow-Adult","1").send(body).expect(503);
    expect(external).not.toHaveBeenCalled();
  } finally { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); }
});
