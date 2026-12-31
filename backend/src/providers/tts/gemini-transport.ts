import { env } from "../../config/env.js";
import { AppError } from "../../utils/error.js";

export const liveTransport: typeof fetch = (url, init) => {
  if (env.GEMINI_LIVE !== "true") throw new AppError("Speech generation is disabled in this environment.", 503);
  return fetch(url, init);
};
