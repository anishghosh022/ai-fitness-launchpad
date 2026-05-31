import { motion } from "framer-motion";
import { Star } from "lucide-react";

const items = [
  { initials: "RS", name: "Rahul Sharma", role: "Software Engineer", quote: "FORMAI completely replaced my gym trainer. The AI form feedback is frighteningly accurate." },
  { initials: "PM", name: "Priya Mehta", role: "Marathon Runner", quote: "The progress tracking kept me consistent for 6 months straight. Best fitness app I've used." },
  { initials: "AK", name: "Arjun Kapoor", role: "College Student", quote: "Rep counting works perfectly even in low light. The personalized plans are genuinely smart." },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[#F5F5F5] tracking-tight">
            Loved by 15 Million Athletes
          </h2>
          <p className="mt-5 text-lg text-[#B0B0B0]">Real results from real people.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {items.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
              className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] hover:-translate-y-1 hover:border-[#00D084] hover:shadow-[0_0_20px_rgba(0,208,132,0.15)] transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-full bg-[#00D084] text-[#0D0D0D] font-bold flex items-center justify-center">
                  {t.initials}
                </div>
                <div>
                  <div className="text-[#F5F5F5] font-semibold">{t.name}</div>
                  <div className="text-xs text-[#B0B0B0]">{t.role}</div>
                </div>
              </div>
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} size={14} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-[#B0B0B0] italic leading-relaxed">"{t.quote}"</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}