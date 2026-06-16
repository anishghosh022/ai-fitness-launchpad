import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";

const links = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "AI Live", href: "#live-session" },
  { label: "AI Coach", href: "#ai-coach" },
];

const sectionIds = links.map((l) => l.href.slice(1));

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "backdrop-blur-xl bg-[#050505]/80 border-b border-[#2A2A2A] shadow-[0_1px_0_rgba(0,245,160,0.08)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 grid grid-cols-2 md:grid-cols-3 items-center">
        <a
          href="#hero"
          className="justify-self-start flex items-baseline gap-1.5 text-2xl md:text-[1.75rem] font-extrabold tracking-tight transition-opacity hover:opacity-80"
        >
          <span className="text-[#F5F5F5]">FORM</span>
          <span className="text-[#00e5a0]">AI</span>
          <span className="text-[#00e5a0]">.</span>
        </a>

        <div className="hidden md:flex items-center justify-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-[#B0B0B0] hover:text-[#F5F5F5] transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="justify-self-end flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/auth/login"
              className="text-sm font-medium text-[#B0B0B0] hover:text-[#F5F5F5] px-2 transition-[color,transform] hover:-translate-y-0.5 active:scale-[0.97]"
            >
              Log In
            </Link>
            <Link
              to="/auth/signup"
              className="text-sm font-bold bg-[#00e5a0] text-black px-5 py-2.5 rounded-[8px] hover:bg-[#00e5a0]/90 transition-[color,background-color,transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,229,160,0.3)] active:scale-[0.97] active:translate-y-0"
            >
              Try FORMAI
            </Link>
          </div>

          <button
            aria-label="Toggle menu"
            className="md:hidden text-[#F5F5F5] p-2"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-[#050505] border-b border-[#2A2A2A]"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {links.map((l) => {
                const isActive = active === l.href.slice(1);
                return (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`py-2 transition-colors ${
                      isActive
                        ? "text-[#00e5a0] font-medium"
                        : "text-[#B0B0B0] hover:text-[#F5F5F5]"
                    }`}
                  >
                    {l.label}
                  </a>
                );
              })}
              <Link
                to="/auth/login"
                onClick={() => setOpen(false)}
                className="text-left text-[#B0B0B0] hover:text-[#F5F5F5] py-2 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/auth/signup"
                onClick={() => setOpen(false)}
                className="bg-[#00e5a0] text-black font-bold text-center py-2.5 rounded-[8px] mt-2 hover:bg-[#00e5a0]/90 transition-colors"
              >
                Try FORMAI
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
