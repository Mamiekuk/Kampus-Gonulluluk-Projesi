import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "cloudflare:workers") return { url: "test:cloudflare", shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === "test:cloudflare") {
      return {
        format: "module",
        source: `export const env = new Proxy({}, {
          get(_target, key) { return globalThis.__testCloudflareEnv?.[key]; }
        });`,
        shortCircuit: true,
      };
    }
    return next(url, context);
  },
});
