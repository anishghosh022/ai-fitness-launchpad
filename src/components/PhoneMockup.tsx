import { motion } from "framer-motion";

interface PhoneMockupProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

/**
 * Premium device frame used to showcase real product screenshots across the
 * marketing site (hero centerpiece + alternating showcase sections).
 */
export default function PhoneMockup({
  src,
  alt,
  className = "",
  priority = false,
}: PhoneMockupProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className={`relative ${className}`}
    >
      {/* Ambient glow */}
      <div
        aria-hidden
        className="absolute inset-0 scale-[0.85] rounded-[3rem] bg-[#00F5A0] opacity-25 blur-[80px] pointer-events-none"
      />

      {/* Device frame */}
      <div className="relative rounded-[2.75rem] border-[6px] border-[#1E1E1E] bg-[#1A1A1A] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/5 overflow-hidden">
        {/* Dynamic island */}
        <div
          aria-hidden
          className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 h-5 w-24 rounded-full bg-[#050505]"
        />
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className="relative block w-full h-auto rounded-[2.25rem]"
        />
        {/* Subtle top sheen */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-[2.25rem] bg-gradient-to-b from-white/[0.06] via-transparent to-transparent pointer-events-none"
        />
      </div>
    </motion.div>
  );
}
