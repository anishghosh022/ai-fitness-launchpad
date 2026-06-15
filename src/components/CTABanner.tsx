import { motion } from "framer-motion";

export default function CTABanner() {
  return (
    <section className="relative overflow-hidden bg-[#08090a] py-[110px] px-[6%] text-center max-[480px]:py-12 max-[480px]:px-[4%]">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[400px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(0,229,160,0.06)_0%,transparent_65%)]"
      />

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-[1] mb-[18px] font-['Space_Grotesk'] text-[clamp(32px,5vw,58px)] font-extrabold tracking-[-2.5px] text-[#f0f2f6]"
      >
        Start training smarter today
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        className="relative z-[1] mb-10 text-[17px] text-[#8a9199]"
      >
        Join 15 million athletes already using FORMAI. Free to start.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
        className="relative z-[1] flex flex-wrap justify-center gap-3 max-[768px]:flex-col max-[768px]:items-center"
      >
        <button className="cursor-pointer rounded-[10px] border-none bg-[#00e5a0] px-9 py-4 text-base font-extrabold text-[#03100a] transition-all duration-[220ms] hover:-translate-y-px hover:bg-[#00ffb5] max-[768px]:w-full max-[768px]:max-w-[340px]">
          Analyse My Form Free
        </button>
        <button className="cursor-pointer rounded-[10px] border border-white/[0.13] bg-transparent px-7 py-4 text-[15px] text-[#f0f2f6] transition-all duration-[220ms] hover:bg-white/[0.04] max-[768px]:w-full max-[768px]:max-w-[340px]">
          No credit card required
        </button>
      </motion.div>
    </section>
  );
}
