import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { ProblemSection } from "@/components/marketing/problem-section";
import { Features } from "@/components/marketing/features";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { SocialProof } from "@/components/marketing/social-proof";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Benefits } from "@/components/marketing/benefits";
import { PricingPreview } from "@/components/marketing/pricing-preview";
import { Faq } from "@/components/marketing/faq";
import { FinalCta } from "@/components/marketing/final-cta";
import { Footer } from "@/components/marketing/footer";

export default function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <div className="min-h-svh overflow-x-clip bg-canvas" data-testid="home-page">
      <Navbar />
      <main>
        <Hero />
        <ProblemSection />
        <Features />
        <ProductShowcase />
        <SocialProof />
        <HowItWorks />
        <Benefits />
        <PricingPreview />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
