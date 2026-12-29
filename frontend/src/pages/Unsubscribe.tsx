import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { apiGet, apiPost } from "@/lib/api";
import type { ActionResult, UnsubscribeInfo } from "@/data/live-types";

export default function Unsubscribe() {
  const { token } = useParams<{ token: string }>();
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ["unsubscribe", token], queryFn: () => apiGet<UnsubscribeInfo>(`/live/unsubscribe/${encodeURIComponent(token ?? "")}`), retry: false });
  const stop = useMutation({ mutationFn: () => apiPost<ActionResult>(`/live/unsubscribe/${encodeURIComponent(token ?? "")}`), onSuccess: () => cache.invalidateQueries({ queryKey: ["unsubscribe", token] }) });
  return <main className="min-h-svh bg-canvas p-6"><Logo testId="unsubscribe-logo" /><section className="mx-auto mt-20 max-w-lg rounded-xl border border-line bg-white p-8" data-testid="unsubscribe-page"><h1 className="text-2xl font-semibold" data-testid="unsubscribe-title">Enquiry email preferences</h1>{query.isLoading ? <p className="mt-4 text-sm" data-testid="unsubscribe-loading">Checking this link…</p> : query.isError ? <p className="mt-4 text-sm text-red-700" data-testid="unsubscribe-error">This link is invalid or unavailable. Please contact the agent by replying to the original email.</p> : query.data?.unsubscribed || stop.isSuccess ? <p className="mt-4 text-sm text-green-700" data-testid="unsubscribe-success">Automated enquiry emails have been stopped. No account or sign-in is needed.</p> : <><p className="mt-4 text-sm leading-relaxed text-ink-muted" data-testid="unsubscribe-description">Stop automated updates for the property enquiry associated with this link. This does not cancel any appointment or affect your ability to contact your agent.</p><Button className="mt-6" disabled={stop.isPending} onClick={() => stop.mutate()} data-testid="unsubscribe-confirm">{stop.isPending ? "Stopping…" : "Stop automated emails"}</Button>{stop.isError && <p role="alert" className="mt-4 text-sm text-red-700" data-testid="unsubscribe-stop-error">Could not update your preference. Please try again.</p>}</>}</section></main>;
}