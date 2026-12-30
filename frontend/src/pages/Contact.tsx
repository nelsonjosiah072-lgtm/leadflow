import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Check, Copy, Mail, Phone } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { Container } from "@/components/marketing/section";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const CONTACT_EMAIL = "nelsonjosiah072@gmail.com";
const CONTACT_PHONE = "515-341-3035";
const EMAIL_LINK = `mailto:${CONTACT_EMAIL}?subject=LeadFlow%20enquiry`;

export default function Contact() {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copying" | "copied" | "error">("idle");

  async function copyEmail() {
    setCopyStatus("copying");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content;
    document.title = "Contact LeadFlow — Get in touch";
    if (description) description.content = `Contact LeadFlow by email at ${CONTACT_EMAIL}. Phone: ${CONTACT_PHONE}. Email is the preferred way to get in touch.`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== undefined) description.content = previousDescription;
    };
  }, []);

  return (
    <div className="flex min-h-svh flex-col bg-canvas" data-testid="contact-page">
      <Navbar />
      <main className="flex-1 py-16 sm:py-24" data-testid="contact-main">
        <Container>
          <p className="text-xs font-semibold tracking-[0.16em] text-brand-strong uppercase" data-testid="contact-eyebrow">Company / Contact</p>
          <div className="mt-7 grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div className="min-w-0 lg:pt-3">
              <h1 className="text-[42px] leading-[1.06] font-semibold tracking-[-0.035em] sm:text-[58px]" data-testid="contact-headline">Contact<br /><span className="text-brand-strong">LeadFlow.</span></h1>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink" data-testid="contact-introduction">Have a question about LeadFlow? Get in touch by email and let us know how we can help.</p>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-muted" data-testid="contact-email-preference">Email is the preferred way to reach us. Include a short description of your question so the conversation starts in the right place.</p>
              <div className="mt-9 max-w-md border-t border-line pt-6">
                <p className="flex items-center gap-2 text-sm font-medium text-navy" data-testid="contact-guides-title"><BookOpen className="size-4 text-brand-strong" aria-hidden="true" />Looking for a little guidance?</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted" data-testid="contact-guides-description">Explore step-by-step help for managing leads, property requirements and follow-ups.</p>
                <Link to="/help" className="group mt-4 inline-flex items-center gap-2 rounded text-sm font-medium text-navy underline-offset-4 transition-colors hover:text-brand-strong hover:underline focus-visible:ring-2 focus-visible:ring-brand" data-testid="contact-guides-link">Browse the guides<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
              </div>
            </div>

            <section className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-float" aria-labelledby="contact-details-title" data-testid="contact-details">
              <div className="flex items-center gap-4 bg-navy px-6 py-6 sm:px-8">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-blue-300" aria-hidden="true"><Mail className="size-5" /></span>
                <div>
                  <p className="text-[11px] font-medium tracking-[0.14em] text-slate-400 uppercase" data-testid="contact-business-name">LeadFlow</p>
                  <h2 id="contact-details-title" className="mt-1 text-xl font-semibold text-white" data-testid="contact-details-title">Get in touch</h2>
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-navy" data-testid="contact-email-label">Email</h3>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700" data-testid="contact-preferred-badge">Preferred contact</span>
                </div>
                <a href={EMAIL_LINK} className="mt-3 inline-block max-w-full break-all rounded text-[19px] font-medium tracking-tight text-navy underline-offset-4 transition-colors hover:text-brand-strong hover:underline focus-visible:ring-2 focus-visible:ring-brand sm:text-[23px]" data-testid="contact-email-address">{CONTACT_EMAIL}</a>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a href={EMAIL_LINK} className={`${buttonVariants({ size: "lg" })} group w-full bg-brand text-white hover:bg-brand-strong sm:w-auto`} data-testid="contact-email-button">Email LeadFlow<ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" /></a>
                  <Button type="button" variant="outline" size="lg" disabled={copyStatus === "copying"} onClick={copyEmail} className="w-full transition-colors sm:w-auto" data-testid="contact-copy-email-button">
                    {copyStatus === "copied" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                    {copyStatus === "copying" ? "Copying…" : copyStatus === "copied" ? "Copied!" : "Copy email"}
                  </Button>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink-muted" data-testid="contact-email-app-note">Opens your email app. Your message is sent only when you choose to send it there.</p>
                <p role="status" aria-live="polite" aria-atomic="true" className={`mt-2 text-xs leading-relaxed ${copyStatus === "copied" ? "text-green-700" : copyStatus === "error" ? "text-amber-800" : "text-ink-muted"}`} data-testid="contact-copy-status">
                  {copyStatus === "copied" ? "Email address copied. Paste it into your webmail’s recipient field." : copyStatus === "error" ? "Your browser couldn’t copy the address. Select the email below and copy it manually." : copyStatus === "copying" ? "Copying the email address…" : "Prefer webmail? Copy just the email address instead."}
                </p>
                {copyStatus === "error" && <Input readOnly value={CONTACT_EMAIL} onFocus={(event) => event.currentTarget.select()} aria-label="Email address for manual copying" className="mt-3" data-testid="contact-copy-manual-address" />}
                <div className="mt-8 flex items-start gap-3 border-t border-line pt-6">
                  <Phone className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  <div>
                    <h3 className="text-xs font-medium text-ink-muted" data-testid="contact-phone-label">Phone</h3>
                    <p className="mt-2 text-lg font-medium tracking-tight text-navy" data-testid="contact-phone-number">{CONTACT_PHONE}</p>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted" data-testid="contact-phone-note">For enquiries, please use the email address above.</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}