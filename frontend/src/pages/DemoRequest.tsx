import { useEffect } from "react";
import { useAuth } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { Container } from "@/components/marketing/section";
import { Button } from "@/components/ui/button";
import { useDemoModal } from "@/lib/demo-modal-context";

export default function DemoRequest() {
  const { isSignedIn } = useAuth();
  const { openDemo } = useDemoModal();
  const cache = useQueryClient();
  useEffect(() => { if (isSignedIn) { cache.invalidateQueries({ queryKey: ["demo-context"] }); openDemo(); } }, [isSignedIn, cache, openDemo]);
  if (!isSignedIn) return <Navigate to="/sign-in?next=demo" replace />;
  return <div className="min-h-svh bg-canvas" data-testid="demo-request-page"><Navbar /><main className="py-20"><Container><p className="text-xs font-semibold tracking-widest text-brand uppercase" data-testid="demo-page-eyebrow">LeadFlow demo enquiries</p><h1 className="mt-5 text-4xl font-semibold" data-testid="demo-page-title">Let’s explore the right fit.</h1><p className="mt-5 max-w-xl leading-relaxed text-ink-muted" data-testid="demo-page-description">Send your enquiry using your verified email. LeadFlow receives the details and you receive a separate confirmation. A date and time must still be arranged directly.</p><Button className="mt-6" onClick={openDemo} data-testid="demo-page-open-form">Open demo enquiry</Button><Link className="mt-6 block text-sm text-blue-700 hover:underline" to="/contact" data-testid="demo-page-contact">Prefer to contact LeadFlow directly?</Link></Container></main><Footer /></div>;
}