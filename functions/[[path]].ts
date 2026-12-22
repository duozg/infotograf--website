// Cloudflare Pages: the share pages (/@user, /p/:id, /h/:id) use the same code as Vercel's middleware.ts.
// _routes.json (written by build.sh) sends only those paths here; everything else is served as static files.
import handler from "../middleware";

export const onRequest = async (ctx: { request: Request; next: () => Promise<Response> }) =>
  (await handler(ctx.request)) ?? ctx.next();
