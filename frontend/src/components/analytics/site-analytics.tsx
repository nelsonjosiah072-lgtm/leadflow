import { Analytics } from "@vercel/analytics/react";
import { useLocation } from "react-router-dom";
import { analyticsPagePath, redactAnalyticsEvent } from "@/lib/analytics";

export function SiteAnalytics() {
  const { pathname } = useLocation();
  const path = analyticsPagePath(pathname);
  // Vercel supplies its ingestion endpoints; other production hosts must not request them.
  // Local/preview development uses the SDK's non-sending development mode.
  const enabled = import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === "production";
  if (!enabled || !path) return null;
  return <Analytics
    mode={import.meta.env.DEV ? "development" : "production"}
    debug={false}
    route={path}
    path={path}
    beforeSend={redactAnalyticsEvent}
  />;
}