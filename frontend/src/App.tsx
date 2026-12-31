import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Pricing from "@/pages/Pricing";
import Dashboard from "@/pages/Dashboard";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import DemoRequest from "@/pages/DemoRequest";
import LiveAuth, { SignInPage } from "@/components/auth/LiveAuth";
import LiveWorkspace from "@/pages/LiveWorkspace";
import Unsubscribe from "@/pages/Unsubscribe";
import Help from "@/pages/Help";
import Placeholder from "@/pages/Placeholder";
import { DemoModalProvider } from "@/lib/demo-modal-context";
import { Toaster } from "@/components/ui/sonner";
import { SiteAnalytics } from "@/components/analytics/site-analytics";
import { SpeedInsights } from "@vercel/speed-insights/react";

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <DemoModalProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/about" element={<About />} />
        <Route element={<LiveAuth />}>
          <Route path="/workspace" element={<LiveWorkspace />} />
          <Route path="/demo" element={<DemoRequest />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignInPage signup />} />
        </Route>
        <Route path="/unsubscribe/:token" element={<Unsubscribe />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/help" element={<Help />} />
        <Route path="/privacy" element={<Placeholder title="Privacy Policy" />} />
        <Route path="/terms" element={<Placeholder title="Terms of Service" />} />
        <Route path="*" element={<Placeholder title="Page not found" notFound />} />
      </Routes>
      <SiteAnalytics />
      <SpeedInsights />
      <Toaster richColors closeButton />
    </DemoModalProvider>
  );
}
