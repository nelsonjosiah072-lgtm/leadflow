import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 items-center justify-center rounded-[9px]",
        inverted ? "bg-white" : "bg-navy",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="none">
        <path d="M4 7h9" stroke={inverted ? "#101C31" : "#FFFFFF"} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M4 12h12" stroke={inverted ? "#101C31" : "#FFFFFF"} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        <path d="M4 17h6" stroke={inverted ? "#101C31" : "#FFFFFF"} strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
        <circle cx="18.5" cy="7" r="2.3" fill="#3B82F6" />
      </svg>
    </span>
  );
}

export function Logo({ inverted = false, to = "/", testId = "nav-brand-logo" }: { inverted?: boolean; to?: string; testId?: string }) {
  return (
    <Link to={to} data-testid={testId} className="group inline-flex items-center gap-2.5" aria-label="LeadFlow home">
      <LogoMark inverted={inverted} />
      <span className={cn("text-[17px] font-semibold tracking-tight", inverted ? "text-white" : "text-navy")}>LeadFlow</span>
    </Link>
  );
}
