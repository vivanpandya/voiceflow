Object.assign(process.env, {
  NODE_ENV: "test", RATE_LIMIT_STORE: "memory", GEMINI_API_KEY: "offline-fixture", GEMINI_LIVE: "false",
  GEMINI_TTS_MODEL: "gemini-3.8-flash-tts", FRONTEND_URL: "http://localhost:5173", DOTENV_CONFIG_PATH: ".env.unused-in-tests",
});
for (const name of ["VERCEL", "VERCEL_ENV", "GEMINI_IP_SHORT_MAX", "GEMINI_IP_DAILY_MAX", "GEMINI_DAILY_BYTES"]) delete process.env[name];
