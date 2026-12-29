import { Link } from "react-router-dom";
import { ArrowUpRight, LockKeyhole, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

export function ExperienceAccess({ idPrefix, className }: { idPrefix: string; className?: string }) {
  const linkClass = "group inline-flex items-center gap-1.5 rounded text-[14px] font-medium text-navy underline-offset-4 outline-none transition-colors hover:text-brand-strong hover:underline focus-visible:ring-2 focus-visible:ring-brand";
  return (
    <div className={cn("grid gap-4 border-t border-line pt-5", className)} data-testid={`${idPrefix}-experience-access`}>
      <div>
        <Link to="/dashboard" className={linkClass} data-testid={`${idPrefix}-explore-dashboard-link`}>
          <Monitor className="size-3.5" aria-hidden="true" /> Explore sample dashboard
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </Link>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted" data-testid={`${idPrefix}-sample-description`}>
          Fictional leads, team examples and reports. No sign-in; edits stay in this browser and no emails are sent.
        </p>
      </div>
      <div>
        <Link to="/workspace" className={linkClass} data-testid={`${idPrefix}-workspace-link`}>
          <LockKeyhole className="size-3.5" aria-hidden="true" /> Open private workspace
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </Link>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted" data-testid={`${idPrefix}-private-description`}>
          Sign in for your own real leads, <span className="font-medium text-red-700" data-testid={`${idPrefix}-hot-label`}>Hot</span>/<span className="font-medium text-orange-700" data-testid={`${idPrefix}-warm-label`}>Warm</span>/<span className="font-medium text-blue-700" data-testid={`${idPrefix}-cold-label`}>Cold</span> readiness, contact-first priorities and permission-based emails.
        </p>
      </div>
    </div>
  );
}