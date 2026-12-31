// Run from backend after building the API. Playwright is supplied by the test environment.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import webGate from "../../../frontend/proxy.ts";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mock } from "node:test";
import express from "express";
import { speechResponse, tone, wave } from "../fixtures/speech.ts";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const frontend = fileURLToPath(new URL("../../../frontend/", import.meta.url));
const buildDir = await mkdtemp(join(tmpdir(), "voiceflow-browser-"));
const servers = [];
let browser;
async function listen(app) {
  const server = app.listen(0, "127.0.0.1");
  servers.push(server);
  await once(server, "listening");
  return "http://127.0.0.1:" + server.address().port;
}

const examples = [
  ["en-US", "Kore", "Good morning"],
  ["hi-IN", "Puck", "नमस्ते दुनिया"],
  ["gu-IN", "Kore", "કેમ છો"],
  ["de-DE", "Charon", "Guten Tag"],
];
// Keep even the fastest clip long enough for a real pointer interaction with Pause.
const fixtureSeconds = 4;
const fixtureAudio = wave(tone(fixtureSeconds * 24000));
let failList = true;
let failSpeech = true;
const calls = [];
mock.module(new URL("../../dist/providers/tts/gemini-transport.js", import.meta.url).href, { namedExports: {
  liveTransport: async (_url, init) => {
    calls.push(JSON.parse(init.body));
    if (failSpeech) { failSpeech = false; return new Response(null, { status: 429, headers: { "Retry-After": "75" } }); }
    return speechResponse(fixtureAudio);
  },
} });

try {
  const ui = express();
  const uiURL = await listen(ui);
  Object.assign(process.env, {
    NODE_ENV: "test", FRONTEND_URL: uiURL, GEMINI_LIVE: "false", GEMINI_API_KEY: "offline-fixture",
    RATE_LIMIT_STORE: "memory",
    DOTENV_CONFIG_PATH: join(buildDir, "unused.env"),
  });
  delete process.env.VERCEL;
  delete process.env.VERCEL_ENV;
  let clock = Date.now();
  const budgetModule = new URL("../../dist/usage/budget.js", import.meta.url);
  const budget = await import(budgetModule);
  mock.module(budgetModule.href, { namedExports: { ...budget, MemoryUsageStore: class extends budget.MemoryUsageStore {
    constructor(limits) { super(limits, () => clock); }
  } } });
  const catalogModule = new URL("../../dist/services/voice.service.js", import.meta.url);
  const { getAvailableVoices } = await import(catalogModule);
  const { AppError } = await import("../../dist/utils/error.js");
  mock.module(catalogModule.href, { namedExports: { getAvailableVoices: async () => {
    if (failList) { failList = false; throw new AppError("Catalog temporarily unavailable.", 503); }
    return getAvailableVoices();
  } } });
  const { default: api } = await import("../../dist/app.js");
  const invite = randomBytes(32).toString("base64url");
  const sessionKey = randomBytes(32).toString("hex");
  const inviteHash = createHash("sha256").update(invite).digest("hex");
  const { createDemoAccess } = await import("../../dist/middleware/demo-access.middleware.js");
  const apiIngress = express();
  apiIngress.use((req, _res, next) => { req.headers["x-vercel-ip-country"] = "IN"; next(); });
  // Browser preflights carry no credential. Use the same exact-origin CORS policy
  // ahead of the access check as the real app.
  const { corsMiddleware } = await import("../../dist/config/cors.js");
  apiIngress.use(corsMiddleware);
  apiIngress.use(createDemoAccess({ NODE_ENV:"production", VERCEL:"1", VERCEL_ENV:"preview", DEMO_SESSION_KEY:sessionKey,
    FRONTEND_URL:uiURL, GEMINI_ALLOWED_COUNTRIES:["IN"] }));
  const apiURL = await listen(apiIngress.use(api));

  execFileSync(process.execPath, [join(frontend, "node_modules/vite/bin/vite.js"), "build", "--outDir", buildDir], {
    cwd: frontend, env: { ...process.env, NODE_ENV: "production", VERCEL:"1", DEMO_INVITE_HASHES:inviteHash, DEMO_SESSION_KEY:sessionKey, VITE_API_BASE_URL: apiURL + "/api" }, stdio: "inherit",
  });
  for (const asset of await readdir(join(buildDir, "assets"))) {
    const bytes = await readFile(join(buildDir, "assets", asset));
    for (const marker of ["DEMO_SESSION_KEY", "DEMO_INVITE_HASHES", sessionKey, inviteHash, invite]) {
      assert.equal(bytes.includes(marker), false, "Server credential material found in a browser asset");
    }
  }
  const { headers, rewrites } = JSON.parse(await readFile(join(frontend, "vercel.json"), "utf8"));
  Object.assign(process.env, { VERCEL:"1", VERCEL_ENV:"preview", DEMO_SESSION_KEY:sessionKey,
    DEMO_INVITE_HASHES:inviteHash, GEMINI_ALLOWED_COUNTRIES:"IN" });
  ui.use(async (req,res,next) => {
    const headers = new Headers();
    for (const [k,v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k,v);
    headers.set("x-vercel-ip-country","IN");
    const result = webGate(new Request(uiURL + req.originalUrl, { method:req.method, headers }));
    if (result.headers.get("x-middleware-next") === "1") return next();
    for (const [key,value] of result.headers) res.set(key,value);
    res.status(result.status).send(await result.text());
  });
  assert.equal((await fetch(uiURL+"/")).status,401);
  assert.equal((await fetch(apiURL+"/api/voices")).status,401);
  ui.use((_req, res, next) => {
    for (const { key, value } of headers[0].headers) res.setHeader(key, value);
    next();
  });
  ui.use(express.static(buildDir));
  for (const { source, destination } of rewrites) ui.get(source, (_req, res) => res.sendFile(join(buildDir, destination)));

  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  const page = await browser.newPage({ httpCredentials:{username:"demo",password:invite,origin:uiURL}, viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => {
    if (["error", "warning"].includes(msg.type()) && !/Failed to load resource.*(429|503)/.test(msg.text())) errors.push(msg.text());
  });
  await page.addInitScript(() => {
    const revoke = URL.revokeObjectURL.bind(URL);
    window.revoked = [];
    URL.revokeObjectURL = url => { window.revoked.push(url); revoke(url); };
  });
  await page.goto(uiURL);
  await page.getByRole("button", { name: "Retry loading voices" }).click();
  await page.getByRole("option", { name: /Gujarati/ }).waitFor({ state: "attached" });
  const generate = page.getByRole("button", { name: "Generate Speech" });
  assert.equal(await generate.isEnabled(), false);
  let previousURL;
  for (const [locale, voice, text] of examples) {
    clock += 86400000;
    await page.getByLabel("Language", { exact: true }).selectOption(locale);
    assert.equal(await page.locator("#voice").inputValue(), "");
    await page.locator("#voice").selectOption(voice);
    await page.locator("#text-input").fill(text);
    if (locale === "en-US") {
      const adult = page.getByRole("checkbox",{name:/18 or older/});
      assert.equal(await adult.isChecked(),false);
      assert.equal(await generate.isEnabled(),false);
      await adult.check();
      assert.equal(await generate.isEnabled(),true);
      await adult.uncheck();
      assert.equal(await generate.isEnabled(),false);
      await adult.check();
      await page.getByText(/On its Free Tier, Google may use text and audio/).waitFor();
      assert.match(await page.locator("#speech-disclosure").innerText(),/sensitive and confidential/);
      assert.equal(await page.locator("#speech-disclosure a").count(),2);
    }
    assert.equal(await page.locator("#pitch").isEnabled(), true);
    assert.equal(await page.locator("#rate").isEnabled(), true);
    // Each locale exercises a different setting with the same 440 Hz fixture.
    const [rate, pitch, volume] = { "en-US":[1,1.1,1], "hi-IN":[2,0.5,1], "gu-IN":[0.5,2,0.5], "de-DE":[1,1,0] }[locale];
    for (const [id, value, min] of [["rate",rate,0.5],["pitch",pitch,0.5],["volume",volume,0]]) {
      const slider = page.locator("#" + id);
      await slider.press("Home");
      for (let step = 0; step < Math.round((value - min) * 10); step++) await slider.press("ArrowRight");
      assert.equal(Number(await slider.inputValue()), value);
    }
    if (locale === "en-US") {
      await generate.click();
      await page.getByRole("alert").filter({ hasText: /quota.*2 minutes/i }).waitFor();
      assert.equal(await generate.isEnabled(), true);
    }
    const before = calls.length;
    const completed = page.waitForResponse(r => r.url() === apiURL + "/api/tts" && r.status() === 200);
    await generate.evaluate(button => { button.click(); button.click(); });
    const mp3 = await (await completed).body();
    assert.deepEqual(mp3.subarray(0, 3), Buffer.from([255, 243, 164]));
    await page.waitForFunction(old => {
      const audio = document.querySelector("audio");
      return audio && audio.src !== old && audio.readyState >= 1 && audio.duration > 0;
    }, previousURL);
    assert.equal(calls.length, before + 1);
    assert.equal(calls.at(-1).contents[0].parts[1].text, text);
    assert.equal(calls.at(-1).generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, voice);
    const currentURL = await page.locator("audio").evaluate(a => a.src);
    const decoded = await page.evaluate(async url => {
      const ctx = new AudioContext({ sampleRate:24000 });
      try {
        const audio = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
        const channel = audio.getChannelData(0);
        const start = Math.floor(channel.length * 0.25), end = Math.floor(channel.length * 0.75);
        let crossings = 0, power = 0;
        for (let i = start; i < end; i++) {
          if (channel[i] > 0 && channel[i-1] <= 0) crossings++;
          power += channel[i] ** 2;
        }
        return { frequency:crossings * audio.sampleRate / (end-start), rms:Math.sqrt(power/(end-start)), duration:audio.duration };
      } finally { await ctx.close(); }
    }, currentURL);
    assert.ok(Math.abs(decoded.duration - fixtureSeconds/rate) < 0.12, JSON.stringify(decoded));
    if (volume) assert.ok(Math.abs(decoded.frequency - 440*pitch) < 30, JSON.stringify(decoded));
    assert.ok(Math.abs(decoded.rms - 0.245*volume) < 0.04, JSON.stringify(decoded));
    if (previousURL) assert.ok(await page.evaluate(url => window.revoked.includes(url), previousURL));
    previousURL = currentURL;
    await page.getByRole("button", { name: "Play audio" }).click();
    await page.waitForFunction(() => document.querySelector("audio").currentTime > 0);
    await page.getByRole("button", { name: "Pause audio" }).click();
    assert.ok(await page.locator("audio").evaluate(a => a.paused));
    await page.getByLabel("Audio progress").press("End");
    assert.ok(await page.locator("audio").evaluate(a => a.currentTime > 0));
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download Audio" }).click();
    const download = await downloading;
    assert.ok(download.suggestedFilename().endsWith(".mp3"));
    assert.deepEqual(await readFile(await download.path()), mp3);
    console.log("Browser workflow passed for", locale);
  }
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  }
  await page.getByRole("button", { name: "About", exact: true }).click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "About");
  await page.getByRole("navigation", {name:"Legal navigation"}).getByRole("link", { name: "Privacy Policy" }).click();
  await page.getByRole("heading", { name: "Privacy Policy", level: 1 }).waitFor();
  await page.waitForFunction(url => window.revoked.includes(url), previousURL);
  for (const [path, name] of [["/privacy", "Privacy Policy"], ["/terms", "Terms of Service"]]) {
    await page.setViewportSize({width:320,height:800});
    await page.goto(uiURL + path);
    await page.getByRole("heading", { name, exact: true, level: 1 }).waitFor();
    assert.match(await page.locator("main").innerText(),/Vivan Pandya/);
    assert.equal(await page.locator('a[href="mailto:vivan.pandya15@gmail.com"]').count() >= 1,true);
    assert.equal(await page.locator("time").getAttribute("datetime"),"2026-12-31");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  }
  for (const [path, name] of [["/privacy", "Privacy Policy"], ["/terms", "Terms of Service"]]) {
    await page.goto(uiURL);
    await page.locator("#speech-disclosure").getByRole("link", { name }).click();
    await page.getByRole("heading", { name, exact: true, level: 1 }).waitFor();
    assert.equal(new URL(page.url()).pathname, path);
  }
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
  assert.equal((await page.context().cookies()).length, 0);
  assert.deepEqual(errors, []);
  console.log("Retry, duplicate submission, playback, seeking, download bytes, URL cleanup, responsive widths and navigation passed.");
} finally {
  await browser?.close();
  for (const server of servers) {
    const closed = once(server, "close");
    server.close();
    server.closeAllConnections();
    await closed;
  }
  if (dirname(buildDir) === resolve(tmpdir())) await rm(buildDir, { recursive: true, force: true });
}
