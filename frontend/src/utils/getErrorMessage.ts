import axios from "axios";

export async function getErrorMessage(error: unknown): Promise<string> {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : "Request failed. Please try again.";
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") return "The request timed out. Try again with less text.";
  if (!error.response) return "Cannot reach VoiceFlow. Check your connection and try again.";
  let data: unknown = error.response.data;
  if (data instanceof Blob) {
    try { data = JSON.parse(await data.text()); } catch { data = null; }
  }
  const retry = Number(error.response.headers?.["retry-after"]);
  const hint = [429, 503].includes(error.response.status) && Number.isSafeInteger(retry) && retry > 0 && retry <= 86400
    ? " Try again in " + (retry < 60 ? retry + (retry === 1 ? " second." : " seconds.") : Math.ceil(retry / 60) + (retry <= 60 ? " minute." : " minutes.")) : "";
  if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
    return data.message + hint;
  }
  if (error.response.status === 429) return hint ? "Too many requests." + hint : "Too many requests. Please try again later.";
  return "Request failed (" + error.response.status + "). Please try again.";
}
