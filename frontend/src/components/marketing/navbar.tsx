import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { BookDemoButton } from "./book-demo-button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export const NAV_SECTIONS = [
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How It Works" },
  { id: "benefits", label: "Benefits" },
] as const;

// eslint-disable-next-line react-refresh/only-export-components
export function useSectionNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (id: string) => {
    if (pathname === "/") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    } else {
      navigate(`/#${id}`);
    }
  };
}

export function Navbar() {
  const goTo = useSectionNav();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkCls =
    "rounded-lg px-3 py-2 text-[14.5px] font-medium text-ink transition-colors hover:bg-slate-100 hover:text-navy";

  return (
    <header
      data-testid="site-navbar"
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled ? "border-line bg-white/90 shadow-[0_1px_0_rgba(16,28,49,0.02)] backdrop-blur-md" : "border-transparent bg-canvas/70 backdrop-blur-sm",
      )}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_SECTIONS.map((s) => (
            <button key={s.id} type="button" data-testid={`nav-link-${s.id}`} onClick={() => goTo(s.id)} className={linkCls}>
              {s.label}
            </button>
          ))}
          <Link
            to="/pricing"
            data-testid="nav-link-pricing"
            className={cn(linkCls, pathname === "/pricing" && "bg-slate-100 text-navy")}
          >
            Pricing
          </Link>
          <Link
            to="/help"
            data-testid="nav-link-guide"
            aria-current={pathname === "/help" ? "page" : undefined}
            className={cn(linkCls, pathname === "/help" && "bg-slate-100 text-navy")}
          >
            Guide
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/workspace" data-testid="nav-workspace-link" aria-label="Open private workspace" className="hidden items-center gap-1.5 rounded-lg px-2 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-slate-100 hover:text-navy lg:inline-flex">
            <LockKeyhole className="size-3.5" aria-hidden="true" /> Workspace
          </Link>
          <BookDemoButton testId="nav-book-demo-button" size="sm" className="hidden sm:inline-flex" />
          <button
            type="button"
            data-testid="nav-mobile-menu-button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-line bg-white text-navy lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" showCloseButton={false} className="w-full gap-0 p-0 sm:max-w-sm" data-testid="nav-mobile-menu">
          <div className="flex h-[68px] items-center justify-between border-b border-line px-5">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo testId="nav-mobile-logo" />
            <button
              type="button"
              aria-label="Close menu"
              data-testid="nav-mobile-close-button"
              onClick={() => setOpen(false)}
              className="inline-flex size-10 items-center justify-center rounded-lg border border-line text-navy"
            >
              <X className="size-5" />
            </button>
          </div>
          <nav className="flex flex-col p-3" aria-label="Mobile">
            {NAV_SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                data-testid={`nav-mobile-link-${s.id}`}
                onClick={() => {
                  setOpen(false);
                  setTimeout(() => goTo(s.id), 220);
                }}
                className="rounded-xl px-4 py-3.5 text-left text-[17px] font-medium text-navy hover:bg-slate-50"
              >
                {s.label}
              </button>
            ))}
            <Link
              to="/pricing"
              onClick={() => setOpen(false)}
              data-testid="nav-mobile-link-pricing"
              className="rounded-xl px-4 py-3.5 text-[17px] font-medium text-navy hover:bg-slate-50"
            >
              Pricing
            </Link>
            <Link
              to="/help"
              onClick={() => setOpen(false)}
              data-testid="nav-mobile-link-guide"
              aria-current={pathname === "/help" ? "page" : undefined}
              className="rounded-xl px-4 py-3.5 text-[17px] font-medium text-navy hover:bg-slate-50"
            >
              Guide
            </Link>
            <div className="mt-2 border-t border-line pt-2">
              <Link to="/dashboard" onClick={() => setOpen(false)} data-testid="nav-mobile-link-dashboard" className="block rounded-xl px-4 py-3 text-[16px] font-medium text-navy transition-colors hover:bg-slate-50">
                Sample dashboard
                <span className="mt-1 block text-xs font-normal text-ink-muted" data-testid="nav-mobile-sample-description">Fictional data · no sign-in</span>
              </Link>
              <Link to="/workspace" onClick={() => setOpen(false)} data-testid="nav-mobile-link-workspace" className="block rounded-xl px-4 py-3 text-[16px] font-medium text-navy transition-colors hover:bg-slate-50">
                Private workspace
                <span className="mt-1 block text-xs font-normal text-ink-muted" data-testid="nav-mobile-workspace-description">Your real leads · sign-in required</span>
              </Link>
            </div>
          </nav>
          <div className="mt-auto border-t border-line p-5">
            <BookDemoButton testId="nav-mobile-book-demo-button" className="w-full" onClick={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
