import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";

const headers = createMiddleware().server(async ({ next, request }) => {
  const pathname = new URL(request.url).pathname;
  setResponseHeaders(new Headers({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "DENY",
    // HTML can contain router serialization and join codes. Revalidate it rather
    // than placing streaming responses in shared caches. Hashed assets use _headers.
    "cache-control": pathname.startsWith("/j/") || pathname.startsWith("/_serverFn/")
      ? "private, no-store"
      : "public, max-age=0, must-revalidate",
  }));
  return next();
});

export const startInstance = createStart(() => ({
  requestMiddleware: [headers, createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" })],
}));
