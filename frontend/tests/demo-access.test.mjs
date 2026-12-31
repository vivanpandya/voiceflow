import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createHash, randomBytes } from "node:crypto";
import proxy from "../proxy.ts";
import { acceptsTicket } from "../../backend/src/security/demo-access.ts";

const original = { ...process.env };
const keys = ["VERCEL","VERCEL_ENV","DEMO_SESSION_KEY","DEMO_INVITE_HASHES","GEMINI_ALLOWED_COUNTRIES"];
afterEach(() => {
  for (const key of keys) { if (original[key] === undefined) delete process.env[key]; else process.env[key] = original[key]; }
});
function config() {
  const invite = randomBytes(32).toString("base64url");
  Object.assign(process.env, { VERCEL:"1", VERCEL_ENV:"preview", DEMO_SESSION_KEY:randomBytes(32).toString("hex"),
    DEMO_INVITE_HASHES:createHash("sha256").update(invite).digest("hex"), GEMINI_ALLOWED_COUNTRIES:"IN" });
  return { Authorization:"Basic " + Buffer.from("demo:" + invite).toString("base64"), "x-vercel-ip-country":"IN" };
}
const origin = "https://review.example";
for (const path of ["/","/privacy","/terms","/index.html","/assets/app.js","/demo/session"]) test("web origin requires an invitation on " + path, () => {
  const headers = config();
  const unauthorized = proxy(new Request(origin+path,{headers:{"x-vercel-ip-country":"IN"}}));
  assert.equal(unauthorized.status,401);
  assert.match(unauthorized.headers.get("www-authenticate"),/Basic/);
  const allowed = proxy(new Request(origin+path,{headers}));
  if (path === "/demo/session") assert.equal(allowed.status,403);
  else {
    assert.equal(allowed.headers.get("x-middleware-next"),"1");
    assert.equal(allowed.headers.get("x-middleware-request-authorization"),null);
    assert.match(allowed.headers.get("Cache-Control"),/no-store/);
  }
});
test("an invited same-origin POST yields a scoped short-lived bearer", async () => {
  const headers = {...config(), Origin:origin, "X-VoiceFlow-Session":"1"};
  const response = proxy(new Request(origin+"/demo/session",{method:"POST",headers}));
  assert.equal(response.status,200);
  assert.match(response.headers.get("cache-control"),/no-store/);
  const {token} = await response.json();
  const now = Math.floor(Date.now()/1000);
  assert.ok(acceptsTicket("Bearer "+token,process.env.DEMO_SESSION_KEY,"preview",origin,now));
  assert.equal(acceptsTicket("Bearer "+token,process.env.DEMO_SESSION_KEY,"preview",origin,now+301),false);
  for (const bad of [{Origin:"https://other.example"},{"X-VoiceFlow-Session":""}]) {
    assert.equal(proxy(new Request(origin+"/demo/session",{method:"POST",headers:{...headers,...bad}})).status,403);
  }
});
test("a missing or blocked country, wrong invitation or incomplete configuration closes the gate", () => {
  const headers=config();
  for (const country of ["","GB","IN,US"]) assert.equal(proxy(new Request(origin,{headers:{...headers,"x-vercel-ip-country":country}})).status,403);
  assert.equal(proxy(new Request(origin,{headers:{...headers,Authorization:"Basic ZGVtbzp3cm9uZw=="}})).status,401);
  for (const key of keys) {
    const saved=process.env[key]; delete process.env[key];
    assert.equal(proxy(new Request(origin,{headers})).status,503);
    process.env[key]=saved;
  }
});
