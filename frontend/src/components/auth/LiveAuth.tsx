import { useEffect, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import { ClerkProvider, SignIn, SignUp, useAuth, useClerk } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { apiGet } from "@/lib/api";
import { beginSession, configureAuthSession } from "@/lib/session";
import type { ClerkConfig } from "@/data/live-types";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

const AUTH_RETURN_KEY = "leadflow-auth-return";

function SessionBoundary({ children }: { children: ReactNode }) {
  const { sessionId, getToken, isLoaded } = useAuth();
  const { signOut } = useClerk();
  const [ready, setReady] = useState<string | null>(null);
  const key = sessionId ?? "signed-out";
  useLayoutEffect(() => {
    if (!isLoaded) return;
    configureAuthSession({ getToken, signOut: (redirectTo) => signOut({ redirectUrl: redirectTo }) });
    if (ready !== key) { beginSession(); setReady(key); }
  }, [isLoaded, getToken, signOut, key, ready]);
  useLayoutEffect(() => () => { configureAuthSession(null); beginSession(); }, []);
  if (!isLoaded || ready !== key) return <p className="p-8 text-sm" data-testid="auth-session-loading">Preparing secure sign-in…</p>;
  return <>{children}</>;
}

export default function LiveAuth() {
  const location = useLocation();
  const configuredOrigin = import.meta.env.VITE_WORKSPACE_ORIGIN as string | undefined;
  let destination: string | null = null;
  if (configuredOrigin) {
    try {
      const origin = new URL(configuredOrigin);
      if (origin.protocol === "https:" && !origin.username && !origin.password && origin.origin !== window.location.origin) {
        destination = new URL(location.pathname + location.search + location.hash, origin.origin).href;
      }
    } catch { /* Invalid optional routing configuration never changes auth. */ }
  }
  if (destination) return <WorkspaceHandoff destination={destination} />;
  return <LocalAuth />;
}

function WorkspaceHandoff({ destination }: { destination: string }) {
  useEffect(() => { window.location.replace(destination); }, [destination]);
  return <main className="min-h-svh bg-canvas p-8" data-testid="workspace-domain-handoff"><Logo testId="workspace-domain-logo" /><p className="mt-10 text-sm text-ink-muted" role="status" data-testid="workspace-domain-message">Opening your secure LeadFlow workspace on its existing sign-in domain…</p><a href={destination} className="mt-4 inline-block text-sm text-blue-700 underline" data-testid="workspace-domain-continue">Continue to your workspace</a></main>;
}

function LocalAuth() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    if (!/^\/sign-(in|up)(\/|$)/.test(pathname)) {
      try { window.sessionStorage.removeItem(AUTH_RETURN_KEY); } catch { /* Storage may be unavailable. */ }
    }
  }, [pathname]);
  const config = useQuery({ queryKey: ["clerk-config"], queryFn: () => apiGet<ClerkConfig>("/clerk/config"), retry: 3, retryDelay: 1500, staleTime: Infinity });
  // Session changes clear query data. Keep the public runtime configuration so
  // clearing private records cannot unmount/remount the sign-in provider.
  const [runtime, setRuntime] = useState<ClerkConfig | null>(null);
  useEffect(() => { if (config.data?.enabled) setRuntime(config.data); }, [config.data]);
  const settings = runtime ?? config.data;
  if (!settings?.enabled) return <div className="min-h-svh bg-canvas p-6"><Logo testId="auth-loading-logo" /><main className="mx-auto mt-24 max-w-lg rounded-xl border border-line bg-white p-8"><h1 className="text-2xl font-semibold" data-testid="auth-loading-title">Your private lead workspace</h1><p className="mt-4 text-sm text-ink-muted" data-testid="auth-loading-message">{config.isLoading ? "Loading secure sign-in…" : "Sign-in is unavailable right now. Your public prototype is still available."}</p>{!config.isLoading && <Button variant="outline" className="mt-5" onClick={() => config.refetch()} data-testid="auth-retry">Try again</Button>}<Link to="/dashboard" className="mt-6 block text-sm text-blue-700 hover:underline" data-testid="auth-back-demo">Back to the public prototype</Link></main></div>;
  return <ClerkProvider publishableKey={settings.publishable_key} proxyUrl={settings.proxy_url || undefined} appearance={{ variables: { colorPrimary: "#101C31", colorBackground: "#FFFFFF", colorForeground: "#334155", colorInput: "#FFFFFF", colorInputForeground: "#101C31", colorBorder: "#E2E8F0", fontFamily: "Geist Variable, sans-serif", borderRadius: "0.65rem" } }} routerPush={(to) => navigate(to)} routerReplace={(to) => navigate(to, { replace: true })} signInUrl="/sign-in" signUpUrl="/sign-up" signInFallbackRedirectUrl="/workspace" signUpFallbackRedirectUrl="/workspace" afterSignOutUrl="/"><SessionBoundary><Outlet /></SessionBoundary></ClerkProvider>;
}

export function SignInPage({ signup = false }: { signup?: boolean }) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const [remembered, setRemembered] = useState<"/demo" | "/workspace">(() => {
    try { return window.sessionStorage.getItem(AUTH_RETURN_KEY) === "/demo" ? "/demo" : "/workspace"; }
    catch { return "/workspace"; }
  });
  const requested = params.get("next");
  // Clerk verification sub-routes omit the entry query. Keep only an allowlisted
  // destination across those steps/remounts, never a user-provided redirect URL.
  const destination = requested !== null ? (requested === "demo" ? "/demo" : "/workspace")
    : /^\/sign-(in|up)\/?$/.test(pathname) ? "/workspace" : remembered;
  useLayoutEffect(() => {
    setRemembered(destination);
    try { window.sessionStorage.setItem(AUTH_RETURN_KEY, destination); } catch { /* Keep in-memory intent. */ }
  }, [destination]);
  const demo = destination === "/demo";
  return <div className="min-h-svh bg-canvas"><header className="flex items-center justify-between gap-4 border-b border-line bg-white p-5 sm:px-8"><Logo testId="signin-logo" /><Link to="/dashboard" className="text-xs text-ink-muted hover:text-brand" data-testid="signin-demo-link">Explore the public prototype</Link></header><main className="mx-auto grid min-h-[calc(100svh-74px)] max-w-6xl items-center gap-12 px-3 py-10 lg:grid-cols-2 lg:px-8"><div className="hidden lg:block"><p className="text-xs font-semibold tracking-widest text-brand uppercase" data-testid="signin-eyebrow">LeadFlow · {demo ? "demo enquiry" : "private workspace"}</p><h1 className="mt-5 text-5xl font-semibold leading-tight" data-testid="signin-title">{demo ? <>A real conversation.<br />A verified email.</> : <>Clear priorities.<br />Thoughtful follow-ups.</>}</h1><p className="mt-6 max-w-md leading-relaxed text-ink-muted" data-testid="signin-copy">{demo ? "Sign in to submit a demo enquiry and receive its confirmation at your own verified email address. No meeting or subscription is booked automatically." : "Manage your own real leads, understand their buying readiness, and send enquiry updates only with recorded permission."}</p><p className="mt-6 text-xs text-ink-muted" data-testid="signin-separation-note">Separate from fictional sample data. Company managers can review only their own company’s follow-up activity; agents edit only their own leads.</p></div><div className="flex min-w-0 items-center justify-center" data-testid="signin-provider-card">{signup ? <SignUp routing="path" path="/sign-up" signInUrl={demo ? "/sign-in?next=demo" : "/sign-in"} forceRedirectUrl={destination} /> : <SignIn routing="path" path="/sign-in" signUpUrl={demo ? "/sign-up?next=demo" : "/sign-up"} forceRedirectUrl={destination} withSignUp />}</div></main></div>;
}