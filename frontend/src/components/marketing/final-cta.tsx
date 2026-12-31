import { Container } from "./section";
import { BookDemoButton } from "./book-demo-button";

export function FinalCta({
  title = "Stop Letting Good Leads Slip Away.",
  copy = "Keep real prospects and their next steps in view with your private workspace, or explore the fictional sample dashboard.",
  testId = "final-cta",
}: {
  title?: string;
  copy?: string;
  testId?: string;
}) {
  return (
    <section className="pb-20 sm:pb-28" data-testid={`${testId}-section`}>
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-navy px-7 py-16 sm:px-14 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_60%_80%_at_100%_0%,black,transparent)]"
          />
          <div className="relative flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-[34px] leading-[1.06] font-semibold text-white sm:text-[48px]" data-testid={`${testId}-headline`}>
                {title}
              </h2>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-300" data-testid={`${testId}-description`}>{copy}</p>
            </div>
            <BookDemoButton testId={`${testId}-book-demo-button`} tone="white" size="lg" arrow />
          </div>
          <p className="relative mt-6 text-xs leading-relaxed text-slate-400" data-testid={`${testId}-form-disclosure`}>Book a Demo sends a real enquiry to LeadFlow and a confirmation to your verified email. A date and time still need to be arranged.</p>
        </div>
      </Container>
    </section>
  );
}
