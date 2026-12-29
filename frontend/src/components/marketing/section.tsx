import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className, inverted = false }: { children: ReactNode; className?: string; inverted?: boolean }) {
  return (
    <p className={cn("text-xs font-semibold tracking-[0.16em] uppercase", inverted ? "text-blue-300" : "text-brand-strong", className)}>
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
  align = "left",
  className,
  id,
  children,
}: {
  eyebrow?: string;
  title: string;
  copy?: string;
  align?: "left" | "center";
  className?: string;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <h2 id={id} className="text-[32px] leading-[1.1] font-semibold sm:text-[40px] lg:text-[44px]">
        {title}
      </h2>
      {copy && <p className="mt-5 text-[17px] leading-relaxed text-ink-muted">{copy}</p>}
      {children}
    </div>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-5 sm:px-8", className)}>{children}</div>;
}
