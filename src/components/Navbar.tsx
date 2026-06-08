import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const links = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "AI Coach", href: "#ai-coach" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-xl bg-[#0D0D0D]/80 border-b border-[#2A2A2A]" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between">
        <a
          href="#hero"
          className="flex items-center gap-1.5 text-[#F5F5F5] font-bold text-xl tracking-tight"
        >
          FORMAI
          <span className="w-1.5 h-1.5 rounded-full bg-[#00D084] mt-2" />
        </a>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-[#B0B0B0] hover:text-[#F5F5F5] transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button className="text-sm text-[#B0B0B0] hover:text-[#F5F5F5] px-4 py-2 transition-colors">
            Log in
          </button>
          <button className="text-sm font-medium bg-[#00D084] text-[#0D0D0D] px-4 py-2 rounded-full hover:bg-[#00D084]/90 transition-all hover:shadow-[0_0_20px_rgba(0,208,132,0.4)]">
            Get Started
          </button>
        </div>

        <button
          aria-label="Toggle menu"
          className="md:hidden text-[#F5F5F5] p-2"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-[#0D0D0D] border-b border-[#2A2A2A]"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="text-[#B0B0B0] hover:text-[#F5F5F5] py-2"
                >
                  {l.label}
                </a>
              ))}
              <button className="text-left text-[#B0B0B0] py-2">Log in</button>
              <button className="bg-[#00D084] text-[#0D0D0D] font-medium py-2.5 rounded-full mt-2">
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
