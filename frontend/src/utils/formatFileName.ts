export function formatFileName(
  text: string,
  extension = "mp3",
): string {
  const cleanText = text
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .toLowerCase()
    .slice(0, 40);

  return `${cleanText || "voiceflow-audio"}.${extension}`;
}