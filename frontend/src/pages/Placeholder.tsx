import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileClock } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { Container } from "@/components/marketing/section";
import { BookDemoButton } from "@/components/marketing/book-demo-button";

export default function Placeholder({ title, notFound = false }: { title: string; notFound?: boolean }) {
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
              {notFound ? "This page doesn't exist" : "Placeholder — not yet created"}
            </p>
            <h1 className="mt-5 text-[40px] leading-[1.05] font-semibold sm:text-[52px]" data-testid="placeholder-title">
              {title}
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-ink-muted" data-testid="placeholder-copy">
              {notFound
                ? "The page you're looking for isn't part of this prototype."
                : `The ${title} page hasn't been written for this prototype. No content, policy, or commitment is implied by this placeholder.`}
            </p>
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
