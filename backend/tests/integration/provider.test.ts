import request from "supertest";
import { beforeEach, expect, it, vi } from "vitest";
import app from "../../src/app.js";
import { GeminiTTSProvider } from "../../src/providers/tts/gemini-tts.provider.js";
import { maxJsonBytes } from "../../src/providers/tts/audio.js";
import { speechResponse, tone } from "../fixtures/speech.js";

const transport = vi.hoisted(() => vi.fn<typeof fetch>());
vi.mock("../../src/providers/tts/gemini-transport.js", () => ({ liveTransport: transport }));
const provider = new GeminiTTSProvider(transport);
const payload = { text: "Hello", language: "en-US", voice: "Kore", rate: 1, pitch: 1, volume: 1 };
beforeEach(() => { transport.mockReset().mockImplementation(async () => speechResponse()); });

it("serves a unique, filtered catalog locally, including supported controls", async () => {
  const { body } = await request(app).get("/api/voices").expect(200);
  expect(body.data).toHaveLength(24);
  const pairs = body.data.map((v: {id: string; language: string}) => [v.id, v.language].join(":"));
  expect(new Set(pairs).size).toBe(pairs.length);
  const filtered = await request(app).get("/api/voices?language=gu-IN").expect(200);
  expect(filtered.body.data).toHaveLength(6);
  expect(filtered.body.data[0]).toMatchObject({ language: "gu-IN", controls: { pitch: true, rate: true, volume: true }, maxTextBytes: 3000 });
  await request(app).get("/api/voices?language=x").expect(400);
  expect(transport).not.toHaveBeenCalled();
});
it("serves an encoded MP3 through the actual Express route", async () => {
  const r = await request(app).post("/api/tts").set("X-VoiceFlow-Adult", "1").send(payload).expect(200);
  expect(r.headers["content-type"]).toMatch(/^audio\/mpeg/);
  expect(r.headers["content-disposition"]).toContain("voiceflow.mp3");
  expect(r.headers["cache-control"]).toContain("no-store");
  expect(r.body.subarray(0, 3)).toEqual(Buffer.from([255, 243, 164]));
});
it.each([
  ["en-US", "English", "Kore", "Hello"], ["hi-IN", "Hindi", "Puck", "नमस्ते दुनिया"],
  ["gu-IN", "Gujarati", "Leda", "કેમ છો"], ["de-DE", "German", "Charon", "Guten Tag"],
])("sends the selected voice and verbatim transcript for %s", async (language, name, voice, text) => {
  const result = await provider.generateSpeech({ ...payload, language, voice, text, pitch: 1.1 });
  expect(result.audioBuffer.length).toBeGreaterThan(1000);
  expect(transport).toHaveBeenCalledOnce();
  const [url, init] = transport.mock.calls[0];
  expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent");
  expect(init).toMatchObject({ method: "POST", redirect: "error", cache: "no-store", headers: { "x-goog-api-key": "offline-fixture" } });
  expect(init?.signal).toBeInstanceOf(AbortSignal);
  expect(JSON.parse(String(init?.body))).toEqual({
    contents: [{ role: "user", parts: [{ text: expect.stringContaining(name) }, { text }] }],
    generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
  });
});
it.each([{ voice: "en-US-Standard-C" }, { language: "??" }, { text: "ह".repeat(1001) }])("validates selections and bytes before transport %#", async invalid => {
  await expect(provider.generateSpeech({ ...payload, ...invalid })).rejects.toMatchObject({ statusCode: 400 });
  expect(transport).not.toHaveBeenCalled();
});
it.each(["ह", "ક"])("accepts exactly 3000 UTF-8 bytes of %s", async char => {
  await provider.generateSpeech({ ...payload, text: char.repeat(1000) });
  expect(transport).toHaveBeenCalledOnce();
});
it("accepts Gemini raw PCM with the documented format", async () => {
  transport.mockResolvedValue(speechResponse(tone(), "audio/L16;codec=pcm;rate=24000"));
  expect((await provider.generateSpeech(payload)).contentType).toBe("audio/mpeg");
});
it.each([[400,400],[401,503],[403,503],[404,502],[408,504],[429,429],[500,503],[503,503],[504,504]])(
  "maps provider HTTP %i safely, without retry", async (status, statusCode) => {
    transport.mockResolvedValue(new Response("private diagnostic", { status, headers: { "Retry-After": "90" } }));
    const error = await provider.generateSpeech(payload).catch(error => error);
    expect(error.statusCode).toBe(statusCode);
    if (status === 429) expect(error.retryAfter).toBe(90);
    expect(error.message).not.toContain("private diagnostic");
    expect(transport).toHaveBeenCalledOnce();
  });
it.each([["TimeoutError",504],["AbortError",504],["TypeError",503]] as const)("maps %s", async (name, statusCode) => {
  transport.mockRejectedValue(Object.assign(new Error("private diagnostic"), { name }));
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({ statusCode });
});
it.each(["SAFETY", "BLOCKLIST", "RECITATION", "PROHIBITED_CONTENT"])("handles safety finish reason %s", async finishReason => {
  transport.mockResolvedValue(Response.json({ candidates: [{ finishReason }] }));
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({ statusCode: 422 });
});
it("handles blocked prompts before candidates are available", async () => {
  transport.mockResolvedValue(Response.json({ promptFeedback: { blockReason: "SAFETY" } }));
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({ statusCode: 422 });
});
it.each([{}, { candidates: [] }, { candidates: [{ finishReason: "MAX_TOKENS" }] },
  { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "unexpected" }] } }] },
  { candidates: [{ finishReason: "STOP", content: { parts: [{ inlineData: { data: "", mimeType: "audio/wav" } }] } }] },
])("rejects incomplete or malformed candidate %#", async body => {
  transport.mockResolvedValue(Response.json(body));
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({ statusCode: 502 });
});
it.each(["text/html", "application/jsonp", "application/json"])("rejects malformed body %s", async mime => {
  transport.mockResolvedValue(new Response("html", { headers: { "Content-Type": mime } }));
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({ statusCode: 502 });
});
it("bounds the streamed body independently of advertised Content-Length", async () => {
  transport.mockResolvedValue(new Response(new Uint8Array(maxJsonBytes + 1), { headers: { "Content-Type": "application/json" } }));
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({ statusCode: 422 });
});
it("bounds simultaneous audio processing and releases slots after failure", async () => {
  let release!: () => void;
  const signal = new Promise<void>(resolve => { release = resolve; });
  transport.mockImplementation(async () => { await signal; return new Response(null, { status: 503 }); });
  const pending = Promise.allSettled([provider.generateSpeech(payload), provider.generateSpeech(payload)]);
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({ statusCode: 503 });
  expect(transport).toHaveBeenCalledTimes(2);
  release(); await pending;
  transport.mockResolvedValue(speechResponse());
  expect((await provider.generateSpeech(payload)).contentType).toBe("audio/mpeg");
});

it("recognizes an invalid server key in a Gemini 400 without echoing diagnostics", async () => {
  transport.mockResolvedValue(Response.json({error:{message:"private",details:[{reason:"API_KEY_INVALID"}]}},{status:400}));
  await expect(provider.generateSpeech(payload)).rejects.toMatchObject({statusCode:503,message:"Speech provider access is unavailable."});
});
