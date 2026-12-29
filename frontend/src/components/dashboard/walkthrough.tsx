import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Check, Compass, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookDemoButton } from "@/components/marketing/book-demo-button";
import { TOUR_STEPS } from "@/lib/walkthrough";
import type { Walkthrough } from "@/lib/walkthrough";
import { cn } from "@/lib/utils";

const STATUS_LABELS = { pending: "Not yet", completed: "Done", skipped: "Skipped", "previously-complete": "Already done" };
interface EntryProps { tour: Walkthrough; onStart: () => void; onResume: () => void }
export function WalkthroughWelcome({ tour, onStart, onResume }: EntryProps) {
  if (tour.state.dismissed || tour.active || tour.state.mode === "finished") return null;
  const started = tour.state.mode === "paused";
  return <section className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5 shadow-card sm:flex-row sm:items-center" aria-labelledby="walkthrough-welcome-title" data-testid="walkthrough-welcome">
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Compass className="size-5" aria-hidden="true" /></span>
    <div className="flex-1"><h2 id="walkthrough-welcome-title" className="text-sm font-semibold" data-testid="walkthrough-welcome-title">{started ? "Pick up where you left off." : "A clear first step. One fictional prospect."}</h2><p className="mt-1 text-xs leading-relaxed text-ink-muted" data-testid="walkthrough-welcome-copy">{started ? `Your guide is saved at step ${tour.state.step + 1}: ${TOUR_STEPS[tour.state.step]}. Resume or restart only the guide — your lead edits stay.` : "Try four hands-on steps: find a prospect, establish ownership, move their stage, and complete a follow-up. Or explore freely."}</p><p className="mt-2 text-[11px] leading-relaxed text-ink-muted" data-testid="walkthrough-welcome-disclosure">The 15 sample prospects are editable. Portfolio totals and reports are illustrative; automation previews do not run.</p></div>
    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:max-w-[210px] sm:flex-col sm:items-stretch"><Button variant="outline" size="sm" onClick={started ? onResume : onStart} data-testid="walkthrough-start">{started ? "Resume walkthrough" : "Start walkthrough"}<ArrowRight className="size-3.5" /></Button>{started && <Button variant="ghost" size="sm" onClick={onStart} data-testid="walkthrough-restart">Restart walkthrough</Button>}<Button variant="ghost" size="sm" onClick={tour.pause} data-testid="walkthrough-explore">Explore on my own</Button></div>
  </section>;
}

interface GuideProps {
  tour: Walkthrough;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  onLocate: () => void;
  onRetry: () => void;
  onSchedule: () => void;
  embedded?: boolean;
}
export function WalkthroughGuide({ tour, onBack, onNext, onSkip, onLocate, onRetry, onSchedule, embedded = false }: GuideProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { state, lead, task } = tour;
  const outcome = state.outcomes[state.step];
  const done = outcome.status !== "pending";
  useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, [state.step]);
  if (!tour.active || !lead) return null;
  const instructions = [
    `Search for “${lead.name}” in All Leads, then open their name. Source, contact details, and history stay together.`,
    `Choose a different assigned agent, add a short note to ${lead.name}'s existing notes, and select Save changes.`,
    `Change ${lead.name}'s stage using the dropdown on their pipeline card. The same card will move to its new column.`,
    !task ? `There is no follow-up for ${lead.name}. Open their details, set Next follow-up, and save. Then return here to mark that task complete.` : task.completed && !state.taskWasPending ? `“${task.title}” is already complete. Acknowledge it without changing the record, or schedule another follow-up in the lead's details.` : `Find ${lead.name}'s task “${task?.title}” and select Mark complete. This updates only the prototype; it sends no email or SMS.`,
  ];
  return <section className={cn("rounded-xl border border-blue-200 bg-white p-4 shadow-card", embedded && "mx-6 my-4 bg-blue-50/30")} aria-label="Guided product walkthrough" data-testid="walkthrough-guide">
    <div className="flex items-center justify-between gap-2"><p className="flex items-center gap-2 text-[10px] font-semibold tracking-wider text-blue-700 uppercase" data-testid="walkthrough-step-number"><Compass className="size-3.5" />Step {state.step + 1} of 4</p><Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={tour.pause} aria-label="Exit walkthrough" data-testid="walkthrough-exit"><X className="size-3" />Exit</Button></div>
    <ol className="mt-3 grid grid-cols-4 gap-1.5" aria-label="Walkthrough progress" data-testid="walkthrough-progress">{state.outcomes.map((item, index) => <li key={TOUR_STEPS[index]} aria-current={state.step === index ? "step" : undefined} title={`${TOUR_STEPS[index]}: ${STATUS_LABELS[item.status]}`} className={cn("rounded-md border px-1 py-1.5 text-center text-[9px]", item.status === "completed" ? "border-green-200 bg-green-50 text-green-800" : item.status === "skipped" ? "border-amber-200 bg-amber-50 text-amber-800" : index === state.step ? "border-blue-200 bg-blue-50 text-blue-800" : "border-line bg-slate-50 text-ink-muted")} data-testid={`walkthrough-progress-${index + 1}`}>{index + 1} · {item.status === "pending" && state.step === index ? "Current" : STATUS_LABELS[item.status]}</li>)}</ol>
    <h2 ref={titleRef} tabIndex={-1} className="mt-4 rounded text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand" data-testid="walkthrough-instruction-title">{TOUR_STEPS[state.step]}</h2>
    <p className="mt-2 text-xs leading-relaxed text-ink" data-testid="walkthrough-instruction">{instructions[state.step]}</p>
    {done && <p role="status" className={cn("mt-3 rounded-lg px-3 py-2 text-xs leading-relaxed", outcome.status === "skipped" ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-800")} data-testid="walkthrough-step-result">{STATUS_LABELS[outcome.status]}: {outcome.summary}</p>}
    {!done && <div className="mt-3 flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={onLocate} data-testid="walkthrough-locate">{state.step === 0 ? "Show search" : state.step === 1 ? "Open lead details" : state.step === 2 ? "Show pipeline card" : "Show follow-up"}<ArrowRight className="size-3" /></Button>{state.step === 3 && (!task || task.completed) && <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={onSchedule} data-testid="walkthrough-schedule">Schedule a follow-up</Button>}{state.step === 3 && task?.completed && !state.taskWasPending && <Button type="button" variant="outline" size="sm" className="h-auto min-h-8 whitespace-normal text-xs" onClick={tour.acknowledge} data-testid="walkthrough-acknowledge">Acknowledge completed task</Button>}</div>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3"><Button type="button" variant="ghost" size="sm" className="px-2 text-xs" disabled={state.step === 0} onClick={onBack} data-testid="walkthrough-back"><ArrowLeft className="size-3" />Back</Button>{!done ? <Button type="button" variant="ghost" size="sm" className="px-2 text-xs" onClick={onSkip} data-testid="walkthrough-skip">Skip step</Button> : <Button type="button" variant="outline" size="sm" className="px-3 text-xs" onClick={onNext} data-testid="walkthrough-next">{state.step === 3 ? "View recap" : "Next step"}<ArrowRight className="size-3" /></Button>}</div>
    {outcome.status === "skipped" && <Button type="button" variant="ghost" size="sm" className="mt-2 w-full text-xs" onClick={onRetry} data-testid="walkthrough-retry">Try this step</Button>}
    <p className="mt-2 text-[10px] leading-relaxed text-ink-muted" data-testid="walkthrough-storage-note">{tour.persistent ? "Progress stays in this browser." : "Storage unavailable — progress lasts for this visit only."} Only saved edits are kept when you leave a step.</p>
  </section>;
}

export function WalkthroughRecap({ tour, onStart }: Pick<EntryProps, "tour" | "onStart">) {
  if (tour.state.mode !== "finished" || tour.state.dismissed) return null;
  const completed = tour.state.outcomes.filter((item) => item.status === "completed").length;
  return <section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-7" data-testid="walkthrough-recap">
    <p className="text-[10px] font-semibold tracking-wider text-blue-700 uppercase" data-testid="walkthrough-recap-eyebrow">Your walkthrough recap</p><h2 className="mt-2 text-xl font-semibold" data-testid="walkthrough-recap-title">One prospect. A clearer next step.</h2><p className="mt-2 text-sm text-ink-muted" data-testid="walkthrough-recap-count">{completed} of 4 actions completed in this guide for {tour.lead?.name}. Skipped and previously completed steps are noted below.</p>
    <ol className="my-5 grid gap-3 lg:grid-cols-2">{tour.state.outcomes.map((item, index) => <li key={TOUR_STEPS[index]} className="flex gap-3 rounded-lg border border-line p-4" data-testid={`walkthrough-recap-step-${index + 1}`}><span className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs", item.status === "completed" ? "bg-green-50 text-green-700" : "bg-slate-100 text-ink-muted")}>{item.status === "completed" ? <Check className="size-3.5" /> : index + 1}</span><div><h3 className="text-xs font-semibold" data-testid={`walkthrough-recap-title-${index + 1}`}>{TOUR_STEPS[index]} · {STATUS_LABELS[item.status]}</h3><p className="mt-2 text-xs leading-relaxed text-ink-muted" data-testid={`walkthrough-recap-detail-${index + 1}`}>{item.summary}</p></div></li>)}</ol>
    <p className="text-xs leading-relaxed text-ink-muted" data-testid="walkthrough-recap-disclosure">Your saved edits remain in this browser. Portfolio totals and reports are fixed illustrations, not calculated from these 15 prospects. Automation previews do not run. Book a Demo opens a local prototype form; nothing is sent or scheduled.</p>
    <div className="mt-5 flex flex-wrap gap-3"><BookDemoButton testId="walkthrough-book-demo" /><Button variant="ghost" onClick={tour.pause} data-testid="walkthrough-continue-exploring">Continue exploring</Button><Button variant="ghost" onClick={onStart} data-testid="walkthrough-replay"><RotateCcw className="size-3.5" />Restart walkthrough</Button></div><p className="mt-3 text-[10px] text-ink-muted" data-testid="walkthrough-restart-note">Restarting resets only this guide — not your lead edits or completed tasks.</p>
  </section>;
}