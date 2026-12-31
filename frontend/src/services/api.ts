import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env?.VITE_API_BASE_URL || (import.meta.env?.DEV ? "http://localhost:5000/api" : "/api"),
  timeout: 110_000,
});

// Only the web origin receives the browser's invitation credentials.
if (import.meta.env?.VITE_HOSTED_DEMO) {
  api.interceptors.request.use(async config => {
    const response = await fetch("/demo/session", {
      method: "POST", credentials: "same-origin", cache: "no-store", redirect: "error",
      headers: { "X-VoiceFlow-Session": "1" }, signal: config.signal as AbortSignal | undefined,
    });
    if (!response.ok) throw new Error("Demo access is unavailable. Reopen your invitation or contact the operator.");
    const { token } = await response.json();
    if (typeof token !== "string" || !/^\d{10}\.[0-9a-f]{64}$/.test(token)) throw new Error("Could not verify demo access.");
    config.headers.set("Authorization", "Bearer " + token);
    return config;
  });
}

export default api;
