import { X, Instagram, Linkedin } from "lucide-react";

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How It Works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Status", href: "#" },
      { label: "Community", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Cookies", href: "#" },
    ],
  },
];

const socials = [
  { Icon: X, label: "X (Twitter)" },
  { Icon: Instagram, label: "Instagram" },
  { Icon: Linkedin, label: "LinkedIn" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#08090a] px-[6%] pt-16 pb-9 max-[480px]:px-[4%] max-[480px]:pt-10 max-[480px]:pb-6">
      <div className="mb-[52px] grid grid-cols-[1.8fr_1fr_1fr_1fr_1fr] gap-10 max-[768px]:grid-cols-2 max-[768px]:gap-7 max-[360px]:grid-cols-1">
        {/* Column 1 — Brand */}
        <div>
          <div className="font-['Space_Grotesk'] text-xl font-extrabold tracking-[-0.5px]">
            <span className="text-[#f0f2f6]">FORM</span>
            <span className="text-[#00e5a0]">AI</span>
            <span className="text-[#00e5a0]"> .</span>
          </div>
          <p className="mt-[14px] max-w-[210px] text-[13px] leading-[1.7] text-[#52585f]">
            AI-powered real-time fitness coaching — train smarter with computer vision form
            correction and personalised workout plans.
          </p>
        </div>

        {columns.map((c) => (
          <div key={c.title}>
            <h4 className="mb-4 text-[10px] font-bold uppercase tracking-[0.7px] text-[#f0f2f6]">
              {c.title}
            </h4>
            {c.links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="mb-[10px] block text-[13px] text-[#52585f] no-underline transition-colors hover:text-[#8a9199]"
              >
                {l.label}
              </a>
            ))}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.07] pt-7 max-[768px]:flex-col max-[768px]:gap-4 max-[768px]:text-center">
        <p className="text-xs text-[#52585f]">© 2025 FORMAI Inc. All rights reserved.</p>
        <div className="flex items-center gap-3 max-[768px]:justify-center">
          {socials.map(({ Icon, label }) => (
            <a
              key={label}
              href="#"
              aria-label={label}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/[0.07] bg-[#1a1b1d] transition-colors duration-200 hover:border-white/[0.13]"
            >
              <Icon size={14} strokeWidth={2} className="text-[#52585f]" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
