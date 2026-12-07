import handler from "vinext/server/fetch-handler";
import { standaloneRequestGuard } from "./standalone-guard.mjs";

// Local build QA only. No Sites dispatcher, mock identity, connector or D1 binding.
export default {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const result = standaloneRequestGuard(request);
    if (result instanceof Response) return result;
    return handler.fetch(result, env, ctx);
  },
};
