import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { AxiosError } from "axios";
import { getVoices } from "../src/api/client.ts";
import api from "../src/services/api.ts";
import { generateSpeech } from "../src/services/speech.service.ts";
import { getErrorMessage } from "../src/utils/getErrorMessage.ts";
import { getLanguages, countWords } from "../src/utils/languages.ts";
import { formatFileName } from "../src/utils/formatFileName.ts";

const original = api.defaults.adapter;
afterEach(() => { api.defaults.adapter = original; });
const payload = { adultConfirmed: true, text: "કેમ છો", language: "gu-IN", voiceId: "Kore", settings: { rate: 1.2, pitch: 1, volume: 0.5 } };
function respond(data, inspect = () => {}) {
  api.defaults.adapter = async config => {
    inspect(config);
    return { status: 200, statusText: "OK", data, headers: {}, config };
  };
}
test("submits all settings and returns the original MP3 bytes under a safe filename", async () => {
  const blob = new Blob([Uint8Array.of(0xff, 0xfb, 0x90, 0)], { type: "audio/mpeg" });
  respond(blob, config => {
    assert.equal(config.url, "/tts");
    assert.equal(config.method, "post");
    assert.equal(config.responseType, "blob");
    assert.equal(config.headers.get("X-VoiceFlow-Adult"), "1");
    assert.deepEqual(JSON.parse(config.data), { text: payload.text, language: "gu-IN", voice: "Kore", ...payload.settings });
  });
  const result = await generateSpeech(payload);
  try {
    assert.equal(result.fileName, "voiceflow-કેમ-છો.mp3");
    assert.deepEqual(await (await fetch(result.audioUrl)).arrayBuffer(), await blob.arrayBuffer());
  } finally { URL.revokeObjectURL(result.audioUrl); }
});
for (const [label, body] of [
  ["empty", new Blob([], { type: "audio/mpeg" })],
  ["unexpected media", new Blob(["html"], { type: "text/html" })],
  ["malformed", new Blob(["<html>"], { type: "audio/mpeg" })],
]) test("rejects " + label + " audio", async () => {
  respond(body);
  await assert.rejects(generateSpeech(payload), /invalid MP3|unreadable audio/);
});
test("fetches the catalog from the same API and rejects a bad response", async () => {
  const voices = [{ id: "Kore", name: "Kore", language: "gu-IN", maxTextBytes: 4000, controls: { pitch: false, rate: true, volume: true } }];
  respond({ success: true, data: [...voices, ...voices, null] }, config => { assert.equal(config.url, "/voices"); assert.equal(config.method, "get"); });
  assert.deepEqual(await getVoices(), voices);
  respond({ success: true, data: [{ id: "obsolete" }] });
  await assert.rejects(getVoices(), /unsupported format/);
  respond({ success: true, data: null });
  await assert.rejects(getVoices(), /catalog/);
});
test("reads server error messages from JSON blobs", async () => {
  const error = new AxiosError("failed", undefined, undefined, undefined, {
    status: 400, data: new Blob([JSON.stringify({ message: "Invalid voice" })], { type: "application/json" }),
  });
  assert.equal(await getErrorMessage(error), "Invalid voice");
});
for (const [status, message] of [
  [429, "Speech usage limit reached. Try a shorter passage or retry later."],
  [503, "Speech usage protection is temporarily unavailable. Please try again."],
]) test("displays the synthesis admission message for Blob HTTP " + status, async () => {
  const data = new Blob([JSON.stringify({ success: false, message })], { type: "application/json" });
  const error = new AxiosError("request failed", undefined, undefined, undefined, { status, data });
  assert.equal(await getErrorMessage(error), message);
});
for (const [code, response, pattern] of [
  ["ETIMEDOUT", undefined, /timed out/], ["ERR_NETWORK", undefined, /connection/],
  ["ERR_BAD_REQUEST", { status: 429, data: new Blob(["gateway"]) }, /Too many/],
]) test("explains " + code, async () => {
  assert.match(await getErrorMessage(new AxiosError("", code, undefined, undefined, response)), pattern);
});
test("sorts readable locale names, including scripts, and preserves wire codes", () => {
  const result = getLanguages(["hi-IN", "gu-IN", "en-US", "zh-Hant-TW", "gu-IN", "bad_locale", ""]);
  assert.deepEqual(result.map(x => x.code), ["zh-Hant-TW", "en-US", "gu-IN", "hi-IN"]);
  assert.match(result[1].name, /English.*United States/);
  assert.match(result[2].name, /Gujarati.*India/);
});
test("counts words across writing systems and excludes punctuation", () => {
  assert.equal(countWords("   ", ""), 0);
  assert.equal(countWords("Hello!  How are you?", "en-US"), 4);
  assert.equal(countWords("નમસ્તે દુનિયા", "gu-IN"), 2);
  assert.ok(countWords("日本語を話します", "ja-JP") > 1);
});
test("filenames are bounded and safe for empty or reserved names", () => {
  assert.equal(formatFileName("!?"), "voiceflow-audio.mp3");
  assert.equal(formatFileName("CON"), "voiceflow-con.mp3");
  assert.equal(formatFileName("a".repeat(80)), "voiceflow-" + "a".repeat(40) + ".mp3");
});

for (const [header, suffix] of [["90","2 minutes."],["1","1 second."],["bogus","quota."]]) {
  test("explains Retry-After header " + header, async () => {
    const error = new AxiosError("", undefined, undefined, undefined, { status:429, headers:{"retry-after":header}, data:{message:"Speech quota."} });
    assert.ok((await getErrorMessage(error)).endsWith(suffix));
  });
}

test("declining adult acknowledgment keeps the passage in the browser", async () => {
  let sent = false;
  respond(null, () => { sent = true; });
  await assert.rejects(generateSpeech({ ...payload, adultConfirmed: false }), /at least 18/);
  assert.equal(sent, false);
});
