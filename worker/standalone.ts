import { serveStandaloneAsset } from "./standalone-assets.mjs";
import { standaloneRequestGuard } from "./standalone-guard.mjs";
import { standaloneGoogleAuth } from "./standalone-google-auth.mjs";
import { standaloneProgress } from "./standalone-progress.mjs";
import { standaloneEntry } from "./standalone-entry.mjs";

// Standalone Worker. Real D1 binding is gated until the verified backup is restored.
export default {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const auth = await standaloneGoogleAuth(request, env, fetch, true);
    if (auth) return auth;
    const progress = await standaloneProgress(request, env);
    if (progress) return progress;
    const entry = await standaloneEntry(request, env);
    if (entry) return entry;
    const result = standaloneRequestGuard(request);
    if (result instanceof Response) return result;
    return serveStandaloneAsset(result, env);
  },
};
