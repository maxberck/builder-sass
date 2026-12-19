import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

// Same rule as storageOrigin() in src/lib/order-storage.ts, which can't be imported here: it is "server-only" and Node loads this file.
const storageOrigin = () => {
  try {
    return process.env.SUPABASE_URL?.trim() ? new URL(process.env.SUPABASE_URL.trim()).origin : null;
  } catch {
    return null;
  }
};

// shortcut: 'unsafe-inline' scripts because Next inlines its RSC payload and nonces would force every page (cacheComponents/PPR) to render dynamically; move to nonces via proxy.ts if dynamic rendering becomes acceptable.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Clients paste any https image URL in the editor (demos use images.unsplash.com).
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // The browser PUTs order files straight to Supabase Storage (signed URLs).
  `connect-src 'self'${storageOrigin() ? ` ${storageOrigin()}` : ""}${dev ? " ws: wss:" : ""}`,
  "frame-src 'self'", // Puck's editor canvas iframe
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  async headers() {
    return [
      // Not /api/media/*: that route sets its own sandbox CSP (a global one would override it; test: security-headers.test.ts).
      { source: "/((?!api/media/).*)", headers: [{ key: "Content-Security-Policy", value: csp }] },
      {
        source: "/:path*", // every path, /api/media/* included
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Browsers ignore HSTS over plain http (dev). No includeSubDomains: client custom domains may have non-TLS subdomains.
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
        ],
      },
      // Dev chunks keep their name when their content changes: Back or a restored tab ran the old one against a fresh
      // document (hydration mismatch). Production names are content-hashed.
      ...(dev ? [{ source: "/_next/static/chunks/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] }] : []),
    ];
  },
  // src/lib/db-tls.ts reads the Supabase CA at runtime: the tracer can't see a readFileSync path, ship it to every function.
  outputFileTracingIncludes: { "/**": ["./certs/prod-ca-2021.crt"] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
