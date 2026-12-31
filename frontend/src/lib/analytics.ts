import type { BeforeSendEvent } from "@vercel/analytics/react";

const PAGE_PATHS = new Set(["/", "/pricing", "/dashboard", "/about", "/workspace", "/demo", "/sign-in", "/sign-up", "/contact", "/help", "/privacy", "/terms"]);

// Only known page names: never record tokens, arbitrary path values, search or hash.
export function analyticsPagePath(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (PAGE_PATHS.has(path)) return path;
  if (path.startsWith("/sign-in/")) return "/sign-in";
  if (path.startsWith("/sign-up/")) return "/sign-up";
  return null;
}

export function redactAnalyticsEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== "pageview") return null;
  try {
    const url = new URL(event.url);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const path = analyticsPagePath(url.pathname);
    return path ? { type: "pageview", url: `${url.origin}${path}` } : null;
  } catch {
    return null;
  }
}