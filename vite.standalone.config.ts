import vinext from "vinext";
import { defineConfig } from "vite";
import { configureToolEnvironment } from "./scripts/tool-environment.mjs";

// Explicitly selected local-only standalone build; never changes Sites' default config.
export default defineConfig(async ({ command }) => {
  if (command !== "build") throw new Error("Standalone profile supports build QA only.");
  configureToolEnvironment(process.cwd());
  const { cloudflare } = await import("@cloudflare/vite-plugin");
  return {
    plugins: [
      vinext(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        config: {
          name: "hem-hanzi-portability-qa",
          main: "./worker/standalone.ts",
          compatibility_date: "2026-05-15",
          compatibility_flags: ["nodejs_compat"],
          workers_dev: false,
          preview_urls: false,
          assets: { run_worker_first: true },
        },
      }),
    ],
  };
});
