import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { DemoModal } from "@/components/marketing/demo-modal";

interface DemoModalCtx {
  openDemo: () => void;
}

const Ctx = createContext<DemoModalCtx | null>(null);

export function DemoModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openDemo = useCallback(() => setOpen(true), []);
  const value = useMemo(() => ({ openDemo }), [openDemo]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <DemoModal open={open} onOpenChange={setOpen} />
    </Ctx.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDemoModal(): DemoModalCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemoModal must be used inside DemoModalProvider");
  return ctx;
}
