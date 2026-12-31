import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, CircleAlert, Loader2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { apiGet, apiPost } from "@/lib/api";
import { errorMessage } from "@/lib/request-error";
import { Button, buttonVariants } from "@/components/ui/button";
import type { DemoContext, DemoEnquiryCreate, DemoReceipt, DemoSendRequest } from "@/data/demo-types";

export const AGENT_COUNT_OPTIONS = ["Just me", "2–5 agents", "6–15 agents", "16–30 agents", "30+ agents"] as const;

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your work email.")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please enter a valid email address, like name@company.com."),
  company: z.string().trim().min(2, "Please enter your company name.").max(160),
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
  const [submitted, setSubmitted] = useState<DemoReceipt | null>(null);
  const requestId = useRef(crypto.randomUUID());
  const context = useQuery({ queryKey: ["demo-context"], queryFn: () => apiGet<DemoContext>("/demo/context"), enabled: open, staleTime: 0, retry: false });
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY, mode: "onTouched" });

  // Closing resets the form, but the cached verified address may not change.
  // Restore that server-owned field on every reopen; it remains read-only.
  useEffect(() => { if (open && context.data?.email) setValue("email", context.data.email); }, [open, context.data?.email, setValue]);
  const send = useMutation({ mutationFn: async (values: FormValues) => {
    const record = await apiPost<DemoReceipt>("/demo/enquiries", { request_id: requestId.current, full_name: values.fullName, company: values.company, agents: values.agents as DemoEnquiryCreate["agents"] } satisfies DemoEnquiryCreate);
    return apiPost<DemoReceipt>(`/demo/enquiries/${record.id}/send`, {} satisfies DemoSendRequest);
  }, onSuccess: (receipt) => setSubmitted(receipt) });
  const refresh = useMutation({ mutationFn: () => apiGet<DemoReceipt>(`/demo/enquiries/${submitted?.id}`), onSuccess: (receipt) => setSubmitted(receipt) });
  const onSubmit = async (values: FormValues) => { try { await send.mutateAsync(values); } catch { /* Render the actual error below; never report a failed send as success. */ } };

  const handleOpenChange = (next: boolean) => {
    if (send.isPending || refresh.isPending) return;
    onOpenChange(next);
    if (!next) {
      setSubmitted(null);
      reset(EMPTY);
      requestId.current = crypto.randomUUID();
      send.reset();
      refresh.reset();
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
        {context.isFetching && !submitted ? <div className="p-8" data-testid="demo-context-loading"><DialogTitle>Request a LeadFlow demo</DialogTitle><DialogDescription className="mt-3">Checking your verified contact details…</DialogDescription></div> : context.isError ? <div className="p-8" data-testid="demo-context-error"><DialogTitle>Unable to load demo enquiries</DialogTitle><DialogDescription className="mt-3">{errorMessage(context.error)}</DialogDescription><Button variant="outline" className="mt-5" onClick={() => context.refetch()} data-testid="demo-context-retry">Try again</Button></div> : !context.data?.authenticated ? <div className="space-y-5 p-8" data-testid="demo-signin-state"><LogoMark /><DialogTitle data-testid="demo-signin-title">A real enquiry. A verified email.</DialogTitle><DialogDescription data-testid="demo-signin-description">Sign in or create an account to send your enquiry to LeadFlow and receive a confirmation at your own verified email address. This does not book a meeting or create a subscription.</DialogDescription><Link to="/demo" className={buttonVariants({ size: "lg" })} onClick={() => handleOpenChange(false)} data-testid="demo-signin-button">Continue to secure sign-in</Link><p className="text-xs text-ink-muted" data-testid="demo-signin-contact">Prefer to email directly? Contact nelsonjosiah072@gmail.com.</p></div> : submitted ? (
          <div className="flex flex-col items-start gap-5 p-7 sm:p-8" data-testid="demo-success-state">
            <span className={`inline-flex size-12 items-center justify-center rounded-full ring-1 ${submitted.notification_status === "accepted" && submitted.confirmation_status === "accepted" ? "bg-green-50 ring-green-200" : "bg-amber-50 ring-amber-200"}`}>
              {submitted.notification_status === "accepted" && submitted.confirmation_status === "accepted" ? <CheckCircle2 className="size-6 text-success" aria-hidden="true" /> : <CircleAlert className="size-6 text-amber-700" aria-hidden="true" />}
            </span>
            <div className="space-y-2">
              <DialogTitle className="text-xl font-semibold text-navy" data-testid="demo-success-title">
                {submitted.notification_status === "accepted" && submitted.confirmation_status === "accepted" ? "Thanks! Your demo enquiry has been submitted." : "Your enquiry is saved — check email status."}
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-relaxed text-ink-muted" data-testid="demo-success-disclosure">
                {submitted.message}
              </DialogDescription>
            </div>
            <dl className="w-full divide-y divide-line rounded-xl border border-line bg-canvas text-sm">
              {[
                ["Name", submitted.full_name],
                ["Verified email", submitted.email],
                ["Company", submitted.company],
                ["Team size", submitted.agents],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-2.5" data-testid={`demo-receipt-field-${k.toLowerCase().replaceAll(" ", "-")}`}>
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="truncate font-medium text-navy">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="w-full space-y-2 text-xs" data-testid="demo-email-statuses"><p data-testid="demo-owner-email-status">LeadFlow notification: {submitted.notification_status === "accepted" ? "accepted for sending" : submitted.notification_status}</p><p data-testid="demo-visitor-email-status">Your confirmation: {submitted.confirmation_status === "accepted" ? "accepted for sending" : submitted.confirmation_status}</p><p className="break-all text-ink-muted" data-testid="demo-enquiry-reference">Reference: {submitted.id}</p></div>
            {submitted.can_retry && <Button variant="outline" disabled={send.isPending} onClick={() => send.mutate(getValues())} data-testid="demo-retry-emails">{send.isPending ? "Retrying…" : "Retry unfinished emails"}</Button>}
            {(submitted.notification_status === "sending" || submitted.confirmation_status === "sending") && <Button variant="outline" disabled={refresh.isPending} onClick={() => refresh.mutate()} data-testid="demo-refresh-status">Refresh email status</Button>}
            {(send.isError || refresh.isError) && <p role="alert" className="text-sm text-red-700" data-testid="demo-receipt-error">{errorMessage(send.error ?? refresh.error)}</p>}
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
                Send your demo enquiry to LeadFlow. We’ll notify nelsonjosiah072@gmail.com and send a separate confirmation to your verified email. A meeting time still needs to be arranged.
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
                  maxLength={120}
                  aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? "demo-error-name" : undefined}
                  className={inputCls(!!errors.fullName)}
                  {...register("fullName")}
                />
                <FieldError id="demo-error-name" message={errors.fullName?.message} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="demo-email" className="text-navy">Verified sign-in email</Label>
                <Input
                  id="demo-email"
                  type="email"
                  data-testid="demo-input-email"
                  placeholder="michael@andersonrealty.com"
                  autoComplete="email"
                  readOnly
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
                  maxLength={160}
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
                disabled={isSubmitting || send.isPending || !context.data?.email_configured}
                data-testid="demo-form-submit-button"
                className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-navy text-[15px] font-medium text-white transition-colors hover:bg-navy-soft disabled:cursor-wait disabled:opacity-80"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Submitting enquiry…
                  </>
                ) : (
                  "Book a Demo"
                )}
              </button>
              {send.isError && <p role="alert" className="text-sm text-red-700" data-testid="demo-send-error">{errorMessage(send.error)} Your request will not be duplicated if you retry.</p>}
              {!context.data?.email_configured && <p className="text-sm text-amber-800" data-testid="demo-email-unavailable">Demo email is currently unavailable. Please contact LeadFlow directly.</p>}
              <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-muted" data-testid="demo-form-send-disclosure">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                Submitting shares these details with LeadFlow and sends a confirmation to your verified email. No calendar booking or payment is made.
              </p>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
