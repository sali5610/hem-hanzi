import vinext from "vinext";
import { defineConfig } from "vite";
import { configureToolEnvironment } from "./scripts/tool-environment.mjs";
import { stagingConfig } from "./scripts/standalone-staging-config.mjs";

// Explicitly selected standalone QA/staging build; never changes Sites' default config.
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
          ...stagingConfig(process.env),
          main: "./worker/standalone.ts",
          compatibility_date: "2026-05-15",
          compatibility_flags: ["nodejs_compat"],
          assets: { run_worker_first: true, binding: "HH_STATIC", html_handling: "none", not_found_handling: "none" },
        },
      }),
    ],
  };
});
