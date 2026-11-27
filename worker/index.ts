/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import type { D1Database, Fetcher } from "@cloudflare/workers-types";
import handler from "vinext/server/app-router-entry";
import { accountRequest, readTestSession } from "../lib/test-auth";

interface Env {
  TEST_LOGIN_HASH?: string;
  TEST_SUPER_ADMIN_HASH?: string;
  TEST_STUDENT_HASH?: string;
  TEST_SESSION_SECRET?: string;
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env = {} as Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const accountResponse = await accountRequest(request, env);
    if (accountResponse) return accountResponse;
    if (url.pathname.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      const origin = request.headers.get("origin");
      const fetchSite = request.headers.get("sec-fetch-site");
      if ((origin && origin !== url.origin) || fetchSite === "cross-site") {
        return Response.json({ success: false, message: "Geçersiz istek kaynağı." }, { status: 403 });
      }
    }
    if (url.pathname === "/api/etkinlikler" && request.method === "POST") {
      return Response.json(
        { success: false, message: "Etkinlikler yalnızca SKS takviminden alınır; bu sitede etkinlik oluşturulamaz." },
        { status: 410 },
      );
    }
    const cleanHeaders = new Headers(request.headers);
    cleanHeaders.delete("x-kampus-test-account");
    cleanHeaders.delete("x-kampus-test-role");
    const testAccount = await readTestSession(request, env);
    if (testAccount) {
      cleanHeaders.set("oai-authenticated-user-id", testAccount.id);
      cleanHeaders.set("oai-authenticated-user-email", testAccount.email);
      cleanHeaders.set("oai-authenticated-user-full-name", encodeURIComponent(testAccount.name));
      cleanHeaders.set("oai-authenticated-user-full-name-encoding", "percent-encoded-utf-8");
      cleanHeaders.set("x-kampus-test-account", "true");
      cleanHeaders.set("x-kampus-test-role", testAccount.role);
      if (url.pathname.startsWith("/api/")) {
        const studentOnly = ["/api/puanlar", "/api/basvurular", "/api/degerlendirmeler"].includes(url.pathname) || url.pathname.startsWith("/api/profil/");
        const organizerOnly = url.pathname.startsWith("/api/organizasyon/");
        if ((studentOnly && testAccount.role !== "OGRENCI") || (organizerOnly && testAccount.role === "OGRENCI")) {
          return Response.json({ success: false, message: "Bu test rolünün işlem yetkisi yok." }, { status: 403 });
        }
        if (!["GET", "HEAD"].includes(request.method)) {
          const studentWrite = testAccount.role === "OGRENCI" && (studentOnly || url.pathname === "/api/profil/ilgi-alanlari" || url.pathname === "/api/hikayeler");
          const superAdminWrite = testAccount.role === "SUPER_ADMIN" && url.pathname === "/api/test/yonetim" && ["POST", "DELETE"].includes(request.method);
          const organizerWrite = testAccount.role !== "OGRENCI" && (
            (url.pathname === "/api/organizasyon/basvurular" && request.method === "PATCH") ||
            (url.pathname === "/api/organizasyon/duyurular" && request.method === "POST")
          );
          if (!studentWrite && !organizerWrite && !superAdminWrite) {
            return Response.json({ success: false, message: "Test hesapları yalnızca ayrılmış test kayıtlarında işlem yapabilir." }, { status: 403 });
          }
        }
      }
    }
    request = new Request(request, { headers: cleanHeaders });

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url)) as unknown as import("@cloudflare/workers-types").Request) as unknown as Promise<Response>,
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    const response = await handler.fetch(request, env as unknown as Parameters<typeof handler.fetch>[1], ctx);
    const securedResponse = new Response(response.body, response);
    securedResponse.headers.set("X-Content-Type-Options", "nosniff");
    securedResponse.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    if (cleanHeaders.has("oai-authenticated-user-id") || cleanHeaders.has("oai-authenticated-user-email") || url.pathname.startsWith("/api/")) {
      securedResponse.headers.set("Cache-Control", "private, no-store");
    }
    return securedResponse;
  },
};

export default worker;
