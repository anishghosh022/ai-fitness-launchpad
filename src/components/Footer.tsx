import { Twitter, Instagram, Github, Linkedin } from "lucide-react";

const columns = [
  { title: "Product", links: ["Features", "How It Works", "Pricing", "Changelog"] },
  { title: "Company", links: ["About", "Blog", "Careers", "Press"] },
  { title: "Support", links: ["Help Center", "Contact", "Status", "Community"] },
  { title: "Legal", links: ["Privacy Policy", "Terms of Service", "Cookie Policy"] },
];

export default function Footer() {
  return (
    <footer className="bg-[#0D0D0D] border-t border-[#2A2A2A] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-1.5 text-[#F5F5F5] font-bold text-xl">
              FORMAI <span className="w-1.5 h-1.5 rounded-full bg-[#00D084] mt-2" />
            </div>
            <p className="mt-3 text-sm text-[#B0B0B0]">Train smarter with AI.</p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-8">
            {columns.map((c) => (
              <div key={c.title}>
                <h4 className="text-sm font-semibold text-[#F5F5F5] mb-4">{c.title}</h4>
                <ul className="space-y-3">
                  {c.links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="text-sm text-[#B0B0B0] hover:text-[#00D084] transition-colors"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#2A2A2A] pt-8 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#B0B0B0]">© 2025 FORMAI Inc. All rights reserved.</p>
          <div className="flex items-center gap-3">
            {[
              { Icon: Twitter, label: "Twitter" },
              { Icon: Instagram, label: "Instagram" },
              { Icon: Github, label: "GitHub" },
              { Icon: Linkedin, label: "LinkedIn" },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="w-9 h-9 rounded-full border border-[#2A2A2A] flex items-center justify-center text-[#B0B0B0] hover:text-[#00D084] hover:border-[#00D084] transition-colors"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
