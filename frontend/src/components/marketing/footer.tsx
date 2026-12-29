import { Link } from "react-router-dom";
import { Logo } from "@/components/brand/logo";
import { useDemoModal } from "@/lib/demo-modal-context";
import { Container } from "./section";
import { useSectionNav } from "./navbar";

const linkCls = "text-left text-[14.5px] text-ink-muted transition-colors duration-200 hover:text-navy";

export function Footer() {
  const goTo = useSectionNav();
  const { openDemo } = useDemoModal();
  return (
    <footer className="border-t border-line bg-white" data-testid="site-footer">
      <Container className="py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo testId="footer-brand-logo" />
            <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-ink-muted" data-testid="footer-description">
              A smarter way to manage real estate leads and opportunities.
            </p>
          </div>
          <nav className="lg:col-span-2" aria-label="Product">
            <h3 className="text-[13px] font-semibold tracking-wide text-navy">Product</h3>
            <ul className="mt-4 flex flex-col gap-3">
              <li><button type="button" className={linkCls} data-testid="footer-link-features" onClick={() => goTo("features")}>Features</button></li>
              <li><button type="button" className={linkCls} data-testid="footer-link-how-it-works" onClick={() => goTo("how-it-works")}>How It Works</button></li>
              <li><Link to="/dashboard" className={linkCls} data-testid="footer-link-dashboard">Sample dashboard</Link></li>
              <li><Link to="/workspace" className={linkCls} data-testid="footer-link-workspace">Private workspace</Link></li>
              <li><Link to="/pricing" className={linkCls} data-testid="footer-link-pricing">Pricing</Link></li>
            </ul>
          </nav>
          <nav className="lg:col-span-2" aria-label="Company">
            <h3 className="text-[13px] font-semibold tracking-wide text-navy">Company</h3>
            <ul className="mt-4 flex flex-col gap-3">
              <li><Link to="/about" className={linkCls} data-testid="footer-link-about">About</Link></li>
              <li><Link to="/contact" className={linkCls} data-testid="footer-link-contact">Contact</Link></li>
              <li><button type="button" className={linkCls} data-testid="footer-book-demo-link" onClick={openDemo}>Book a Demo</button></li>
            </ul>
          </nav>
          <nav className="lg:col-span-3" aria-label="Resources">
            <h3 className="text-[13px] font-semibold tracking-wide text-navy">Resources</h3>
            <ul className="mt-4 flex flex-col gap-3">
              <li><Link to="/help" className={linkCls} data-testid="footer-link-help">Help Center</Link></li>
              <li><Link to="/privacy" className={linkCls} data-testid="footer-link-privacy">Privacy Policy</Link></li>
              <li><Link to="/terms" className={linkCls} data-testid="footer-link-terms">Terms of Service</Link></li>
            </ul>
          </nav>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-[13px] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p data-testid="footer-copyright">© 2026 LeadFlow. All rights reserved.</p>
          <p className="max-w-xl sm:text-right" data-testid="footer-prototype-note">Public samples, testimonials and figures are fictional; plans are proposed. Real leads and emails belong only to the signed-in private workspace.</p>
        </div>
      </Container>
    </footer>
  );
}
