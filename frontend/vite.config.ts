import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  define: { "import.meta.env.VITE_HOSTED_DEMO": JSON.stringify(process.env.VERCEL === "1") },
  plugins: [react(), tailwindcss()],
});
