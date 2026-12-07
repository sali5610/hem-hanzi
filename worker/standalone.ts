import handler from "vinext/server/fetch-handler";
import { standaloneRequestGuard } from "./standalone-guard.mjs";
import { standaloneGoogleAuth } from "./standalone-google-auth.mjs";

// Local build QA only. No Sites dispatcher, mock identity, connector or D1 binding.
export default {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const auth = await standaloneGoogleAuth(request, env);
    if (auth) return auth;
    const result = standaloneRequestGuard(request);
    if (result instanceof Response) return result;
    return handler.fetch(result, env, ctx);
  },
};
