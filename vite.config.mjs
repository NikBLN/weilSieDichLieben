import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Development server only (not part of the build): serves the example header
// notice from docs/notice/, so there is one file to edit while testing.
// Images come from public/ like all other images.
// In production the file lives on the web server, see README "Header notice".
const NOTICE_FILE = fileURLToPath(
  new URL("./docs/notice/notice.json", import.meta.url)
);

const devNotice = () => ({
  name: "dev-notice",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/notice.json", async (req, res) => {
      res.setHeader("Cache-Control", "no-store");
      try {
        const body = await readFile(NOTICE_FILE);
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(body);
      } catch {
        // A missing file answers 404 instead of the app's index.html.
        res.statusCode = 404;
        res.end();
      }
    });
  },
});

export default defineConfig({
  plugins: [react(), devNotice()],
  server: {
    port: 3000,
  },
  build: {
    // The deploy workflows upload ./build/.
    outDir: "build",
    // Older than Vite's default, so boards on older tablets keep working.
    target: ["es2020", "chrome87", "edge88", "firefox78", "safari14"],
    // antd makes the single bundle larger than Vite's warning limit.
    chunkSizeWarningLimit: 1000,
  },
  test: {
    environment: "jsdom",
    globals: true,
    // Mocks are reset before each test, so set implementations in beforeEach.
    mockReset: true,
    setupFiles: ["src/setupTests.js"],
  },
});
