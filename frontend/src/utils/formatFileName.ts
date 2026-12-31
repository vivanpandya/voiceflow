export function formatFileName(text: string): string {
  const slug = Array.from(text.normalize("NFC").trim().toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")).slice(0, 40).join("").replace(/^-+|-+$/g, "");
  return slug ? "voiceflow-" + slug + ".mp3" : "voiceflow-audio.mp3";
}
