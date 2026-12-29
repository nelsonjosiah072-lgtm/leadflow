import { ArrowRight } from "lucide-react";
import { useDemoModal } from "@/lib/demo-modal-context";
import { cn } from "@/lib/utils";

type Tone = "navy" | "blue" | "white" | "outline";

const TONES: Record<Tone, string> = {
  navy: "bg-navy text-white hover:bg-navy-soft shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_1px_2px_rgba(16,28,49,0.2)]",
  blue: "bg-brand text-white hover:bg-brand-strong shadow-[0_1px_2px_rgba(37,99,235,0.3)]",
  white: "bg-white text-navy hover:bg-slate-100",
  outline: "border border-line bg-white text-navy hover:border-slate-300 hover:bg-slate-50",
};

export function BookDemoButton({
  testId,
  tone = "navy",
  size = "md",
  arrow = false,
  className,
  onClick,
}: {
  testId: string;
  tone?: Tone;
  size?: "sm" | "md" | "lg";
  arrow?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const { openDemo } = useDemoModal();
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={() => {
        onClick?.();
        openDemo();
      }}
      className={cn(
        "group inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] font-medium whitespace-nowrap outline-none transition-[background-color,border-color,transform,box-shadow] duration-200 focus-visible:ring-3 focus-visible:ring-brand/40 active:translate-y-px",
        size === "sm" && "h-9 px-3.5 text-sm",
        size === "md" && "h-11 px-5 text-[15px]",
        size === "lg" && "h-12 px-6 text-base",
        TONES[tone],
        className,
      )}
    >
      Book a Demo
      {arrow && <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />}
    </button>
  );
}
