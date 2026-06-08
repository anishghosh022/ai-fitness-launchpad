import { motion } from "framer-motion";

export default function CTABanner() {
  return (
    <section className="bg-[#0a1f12] py-20 px-4 sm:px-6 lg:px-8 border-y border-[#00D084]/10">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-4xl mx-auto text-center"
      >
        <h2 className="text-4xl md:text-5xl font-bold text-[#F5F5F5] tracking-tight">
          Start Training Smarter Today
        </h2>
        <p className="mt-5 text-lg text-[#B0B0B0]">
          Join 15 million athletes already using FORMAI.
        </p>
        <button className="mt-10 px-10 py-4 rounded-full bg-[#00D084] text-[#0D0D0D] font-semibold hover:bg-[#00D084]/90 transition-all hover:shadow-[0_0_40px_rgba(0,208,132,0.5)] hover:-translate-y-0.5">
          Get Started Free — No Credit Card Required
        </button>
      </motion.div>
    </section>
  );
}
