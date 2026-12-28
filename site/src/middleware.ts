// Brand switch, server side. With PT_BRAND=bolt (npm run build:bolt) every HTML page gets data-brand="bolt" on
// <html> at build time, so the second identity's tokens (src/styles/brand.css) apply before first paint, with
// no flash. In the default build this middleware passes every response through untouched.
import { defineMiddleware } from 'astro:middleware';

const BRAND = import.meta.env.PT_BRAND;

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (BRAND !== 'bolt') return response;
  if (!(response.headers.get('content-type') ?? '').includes('text/html')) return response;
  const html = await response.text();
  return new Response(html.replace(/<html\b/, '<html data-brand="bolt"'), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});
