import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

export const AGENT_COUNT_OPTIONS = ["Just me", "2–5 agents", "6–15 agents", "16–30 agents", "30+ agents"] as const;

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your work email.")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please enter a valid email address, like name@company.com."),
  company: z.string().trim().min(2, "Please enter your company name."),
  agents: z.string().min(1, "Please select the number of agents."),
});

type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = { fullName: "", email: "", company: "", agents: "" };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} data-testid={id} className="text-[13px] text-red-600" role="alert">
      {message}
    </p>
  );
}

export function DemoModal({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [submitted, setSubmitted] = useState<FormValues | null>(null);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY, mode: "onTouched" });

  const onSubmit = async (values: FormValues) => {
    // Prototype only: nothing is sent anywhere. Simulate a short processing delay.
    await new Promise((r) => setTimeout(r, 900));
    setSubmitted(values);
  };

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setTimeout(() => {
        setSubmitted(null);
        reset(EMPTY);
      }, 200);
    }
  };

  const inputCls = (bad: boolean) =>
    cn("h-11 rounded-[10px] bg-white px-3 text-[15px]", bad && "border-red-400 focus-visible:ring-red-200");

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        data-testid="book-demo-modal"
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl p-0 sm:max-w-[480px]"
      >
        {submitted ? (
          <div className="flex flex-col items-start gap-5 p-7 sm:p-8" data-testid="demo-success-state">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-green-50 ring-1 ring-green-200">
              <CheckCircle2 className="size-6 text-success" />
            </span>
            <div className="space-y-2">
              <DialogTitle className="text-xl font-semibold text-navy" data-testid="demo-success-title">
                Thanks! Your demo request has been recorded in this prototype.
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-relaxed text-ink-muted" data-testid="demo-success-disclosure">
                This form is local-only, so no demo has been scheduled and no information was sent. Here's what you entered:
              </DialogDescription>
            </div>
            <dl className="w-full divide-y divide-line rounded-xl border border-line bg-canvas text-sm">
              {[
                ["Name", submitted.fullName],
                ["Work email", submitted.email],
                ["Company", submitted.company],
                ["Team size", submitted.agents],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="truncate font-medium text-navy">{v}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              data-testid="demo-success-close-button"
              onClick={() => handleOpenChange(false)}
              className="h-11 w-full rounded-[10px] bg-navy text-[15px] font-medium text-white transition-colors hover:bg-navy-soft"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col" data-testid="demo-form">
            <div className="border-b border-line p-7 pb-6 sm:p-8 sm:pb-6">
              <LogoMark className="mb-5" />
              <DialogTitle className="text-[22px] leading-tight font-semibold text-navy">
                Let's Find the Right Solution for Your Team.
              </DialogTitle>
              <DialogDescription className="mt-2 text-[15px] leading-relaxed text-ink-muted" data-testid="demo-form-description">
                Try this form with sample details. It stays in your browser and does not send a request to a sales team.
              </DialogDescription>
            </div>
            <div className="grid gap-4 p-7 sm:p-8">
              <div className="grid gap-1.5">
                <Label htmlFor="demo-name" className="text-navy">Full Name</Label>
                <Input
                  id="demo-name"
                  data-testid="demo-input-name"
                  placeholder="Michael Anderson"
                  autoComplete="name"
                  aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? "demo-error-name" : undefined}
                  className={inputCls(!!errors.fullName)}
                  {...register("fullName")}
                />
                <FieldError id="demo-error-name" message={errors.fullName?.message} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="demo-email" className="text-navy">Work Email</Label>
                <Input
                  id="demo-email"
                  type="email"
                  data-testid="demo-input-email"
                  placeholder="michael@andersonrealty.com"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "demo-error-email" : undefined}
                  className={inputCls(!!errors.email)}
                  {...register("email")}
                />
                <FieldError id="demo-error-email" message={errors.email?.message} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="demo-company" className="text-navy">Company Name</Label>
                <Input
                  id="demo-company"
                  data-testid="demo-input-company"
                  placeholder="Anderson Realty Group"
                  autoComplete="organization"
                  aria-invalid={!!errors.company}
                  aria-describedby={errors.company ? "demo-error-company" : undefined}
                  className={inputCls(!!errors.company)}
                  {...register("company")}
                />
                <FieldError id="demo-error-company" message={errors.company?.message} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="demo-agents" className="text-navy">Number of Agents</Label>
                <Controller
                  control={control}
                  name="agents"
                  render={({ field }) => (
                    <Select value={field.value || null} onValueChange={(v: string) => field.onChange(v)}>
                      <SelectTrigger
                        id="demo-agents"
                        data-testid="demo-select-agents"
                        aria-invalid={!!errors.agents}
                        onBlur={field.onBlur}
                        className={cn("h-11! w-full rounded-[10px] bg-white px-3 text-[15px]", errors.agents && "border-red-400")}
                      >
                        <SelectValue>
                          {(v: string | null) => (v ? v : <span className="text-ink-muted">Select team size</span>)}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {AGENT_COUNT_OPTIONS.map((o) => (
                          <SelectItem key={o} value={o} data-testid={`demo-agents-option-${o.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}>
                            {o}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError id="demo-error-agents" message={errors.agents?.message} />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                data-testid="demo-form-submit-button"
                className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-navy text-[15px] font-medium text-white transition-colors hover:bg-navy-soft disabled:cursor-wait disabled:opacity-80"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Recording request…
                  </>
                ) : (
                  "Book a Demo"
                )}
              </button>
              <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-muted" data-testid="demo-form-local-disclosure">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                Prototype form — your details stay in this browser and are not sent to anyone.
              </p>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
