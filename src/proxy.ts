import { NextResponse, type NextRequest } from "next/server";
import { decodeSession, homePath, SESSION_COOKIE } from "@/lib/auth";
import { cleanHost } from "@/lib/hosts";
import { findPreviewPage } from "@/lib/site-admin";

const PROTECTED = /^\/(admin|dashboard|editor)(\/|$)/;
const PREVIEW = /^\/preview\/([^/]+)(\/.*)?$/;

// Multi-tenancy via independent custom domains only (no subdomains).
export async function proxy(req: NextRequest) {
  const host = cleanHost(req.headers.get("host"));
  const appDomain = cleanHost(process.env.NEXT_PUBLIC_APP_DOMAIN);

  if (host === "localhost" || host === appDomain) {
    // cacheComponents flushes the page's 200 shell before its notFound() runs, so a dead preview link 404s here.
    const preview = PREVIEW.exec(req.nextUrl.pathname);
    if (preview && !(await findPreviewPage(preview[1], preview[2] ?? "/"))) return NextResponse.rewrite(new URL("/preview", req.url));
    return gate(req);
  }

  // Client sites stay public: rewrite before any auth check.
  const url = req.nextUrl.clone();
  url.pathname = `/_sites/${host}${req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname}`;
  return NextResponse.rewrite(url);
}

// Fast cookie-only redirect for pages; pages, server actions and /api routes re-check (incl. sessionVersion) via src/lib/authorization.ts.
function gate(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isProtected = PROTECTED.test(pathname);
  if (!isProtected && pathname !== "/change-password") return NextResponse.next();

  const session = decodeSession(req.cookies.get(SESSION_COOKIE)?.value);
  const to = (path: string) => NextResponse.redirect(new URL(path, req.url));

  if (!session) return to(isProtected ? `/login?next=${encodeURIComponent(pathname + search)}` : "/login");
  if (!isProtected) return NextResponse.next();
  if (session.mcp) return to("/change-password");
  if (pathname.startsWith("/admin") && session.role !== "ADMIN") return to("/dashboard");
  if (pathname === "/admin") return to(homePath("ADMIN")); // no /admin page: the catalog is the admin landing view
  return NextResponse.next();
}

export const config = {
  // Skip API routes, Next internals and files with an extension (favicon, images…).
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
