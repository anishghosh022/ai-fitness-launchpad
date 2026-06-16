import { createFileRoute } from "@tanstack/react-router";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import LiveSession from "@/components/LiveSession";
import ShowcaseRecords from "@/components/ShowcaseRecords";
import ProcessSteps from "@/components/ProcessSteps";
import ShowcaseSessions from "@/components/ShowcaseSessions";
import AICoach from "@/components/AICoach";
import RecordsDashboard from "@/components/RecordsDashboard";
import RealSessions from "@/components/RealSessions";
import SmartFeatures from "@/components/SmartFeatures";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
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
    <main className="min-h-screen bg-[#050505] text-[#F5F5F5] antialiased">
      <Navbar />
      <Hero />
      <LiveSession />
      <ShowcaseRecords />
      <ProcessSteps />
      <ShowcaseSessions />
      <AICoach />
      <RecordsDashboard />
      <RealSessions />
      <SmartFeatures />
      <Pricing />
      <FAQ />
      <Footer />
    </main>
  );
}
