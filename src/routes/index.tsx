import { createFileRoute } from "@tanstack/react-router";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import DashboardPreview from "@/components/DashboardPreview";
import AICoach from "@/components/AICoach";
import Pricing from "@/components/Pricing";
import CTABanner from "@/components/CTABanner";
import Footer from "@/components/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FORMAI — Your AI-Powered Fitness Trainer" },
      {
        name: "description",
        content:
          "FORMAI uses computer vision and ML to count reps, correct form, and build personalized workout plans in real time.",
      },
      { property: "og:title", content: "FORMAI — Your AI-Powered Fitness Trainer" },
      {
        property: "og:description",
        content:
          "Real-time AI fitness coaching, form correction, and personalized plans for 15M+ athletes.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen bg-[#0D0D0D] text-[#F5F5F5] antialiased">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <DashboardPreview />
      <AICoach />
      <Pricing />
      <CTABanner />
      <Footer />
    </main>
  );
}
