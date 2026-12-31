import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileClock } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { Container } from "@/components/marketing/section";
import { BookDemoButton } from "@/components/marketing/book-demo-button";

export default function Placeholder({ title, notFound = false }: { title: string; notFound?: boolean }) {
  const privacyNotice = title === "Privacy Policy" && !notFound;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <div className="flex min-h-svh flex-col bg-canvas" data-testid="placeholder-page">
      <Navbar />
      <main className="flex-1 py-24 sm:py-32">
        <Container>
          <div className="max-w-xl">
            <span className="inline-flex size-12 items-center justify-center rounded-xl border border-line bg-white shadow-card">
              <FileClock className="size-5 text-navy" />
            </span>
            <p className="mt-8 inline-flex rounded-full bg-amber-50 px-3 py-1 text-[12px] font-medium text-amber-700 ring-1 ring-amber-200 ring-inset" data-testid="placeholder-badge">
              {notFound ? "This page doesn't exist" : privacyNotice ? "Data-use notices · full privacy policy pending" : "Placeholder — not yet created"}
            </p>
            <h1 className="mt-5 text-[40px] leading-[1.05] font-semibold sm:text-[52px]" data-testid="placeholder-title">
              {title}
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-ink-muted" data-testid="placeholder-copy">
              {notFound
                ? "The page you're looking for isn't part of this prototype."
                : privacyNotice ? "These notices describe analytics, demo enquiries and company visibility. A complete privacy policy covering the service has not yet been published."
                : `The ${title} page hasn't been written for this prototype. No content, policy, or commitment is implied by this placeholder.`}
            </p>
            {privacyNotice && <section className="mt-7 space-y-4 rounded-xl border border-line bg-white p-6 text-sm leading-relaxed text-ink-muted" aria-labelledby="analytics-privacy-title" data-testid="analytics-privacy-notice">
              <h2 id="analytics-privacy-title" className="font-semibold text-navy" data-testid="analytics-privacy-title">Page-view analytics</h2>
              <p data-testid="analytics-privacy-scope">On production deployments hosted on Vercel with Web Analytics enabled, LeadFlow measures visits to public pages and the private workspace using Vercel Web Analytics. Development previews do not send production analytics.</p>
              <p data-testid="analytics-privacy-data">The integration passes known page names, not lead names, email addresses, notes, property requirements or account IDs. Query strings and URL fragments are removed, sign-in paths are generalized, and unsubscribe-token and unrecognized paths are excluded. Browser requests use an origin-only referrer policy.</p>
              <p data-testid="analytics-privacy-events">No custom events, lead details or form entries are sent to analytics. This notice is not a complete privacy policy or a claim of legal compliance.</p>
            </section>}
            {privacyNotice && <section className="mt-5 space-y-3 rounded-xl border border-line bg-white p-6 text-sm leading-relaxed text-ink-muted" data-testid="enquiry-company-privacy-notice"><h2 className="font-semibold text-navy" data-testid="enquiry-privacy-title">Demo enquiries and company access</h2><p data-testid="enquiry-privacy-data">Submitting a demo enquiry stores your name, verified email, company and team size, and emails those details to nelsonjosiah072@gmail.com. A separate transactional confirmation goes to your verified email. The enquiry and send status are retained so retries do not duplicate accepted emails; no meeting or payment is created.</p><p data-testid="company-privacy-data">Creating or accepting membership in a company makes your existing and future lead activity visible to that company's managers. Managers receive lead names, stages and follow-up summaries, not private notes, prospect email addresses or property requirements. Agents edit only their own leads; other companies are excluded. Paused accounts remain assigned to the company.</p></section>}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <BookDemoButton testId="placeholder-book-demo-button" />
              <Link to="/" data-testid="placeholder-back-home-link" className="inline-flex items-center gap-1.5 text-[15px] font-medium text-navy underline-offset-4 hover:underline">
                <ArrowLeft className="size-4" /> Back to home
              </Link>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
