import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How does AI tracking work?",
    answer:
      "FORMAI uses your device's camera with on-device computer vision (powered by MediaPipe pose detection) to map your body's key joints in real time. From there, our models count reps, measure range of motion, and score your form — all without any wearables or extra hardware.",
  },
  {
    question: "Is camera data stored?",
    answer:
      "No. Your video feed is processed entirely on your device and is never uploaded or recorded. We only save the resulting workout stats — reps, form scores, and session summaries — so you can track your progress over time.",
  },
  {
    question: "Can I use FORMAI on mobile?",
    answer:
      "Yes. FORMAI runs directly in your mobile browser — no app install required. Just open your camera, prop up your phone, and start your workout. It works great on phones, tablets, and laptops.",
  },
  {
    question: "Do I need gym equipment?",
    answer:
      "Not at all. Most of FORMAI's exercise library is bodyweight-based — squats, push-ups, lunges, planks, and more — so you can train anywhere. If you do have dumbbells or a bench, FORMAI can incorporate those too.",
  },
  {
    question: "Is FORMAI free?",
    answer:
      "Yes — our Free plan includes a limited number of workouts per month with basic rep counting and posture alerts, no credit card required. Pro and Elite plans unlock unlimited workouts, advanced analytics, and deeper AI coaching.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="py-24 md:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00F5A0] mb-4">
            FAQ
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#F5F5F5] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-5 text-lg text-[#B0B0B0]">
            Everything you need to know before you get started.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Accordion type="single" collapsible className="w-full space-y-3">
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.question}
                value={faq.question}
                className="rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm px-6 data-[state=open]:border-[#00F5A0]/40"
              >
                <AccordionTrigger className="text-left text-[#F5F5F5] font-semibold hover:no-underline hover:text-[#00F5A0] [&[data-state=open]>svg]:text-[#00F5A0]">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-[#B0B0B0] leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
