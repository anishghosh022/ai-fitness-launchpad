import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function TopNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#2A2A2A]/50 bg-[#1A1A1A]/80 backdrop-blur-xl">
      <div className="flex items-center gap-4 px-4 md:px-8 py-4">
        <div className="flex-1 max-w-md ml-12 md:ml-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B0B0B0]" />
            <Input
              type="search"
              placeholder="Search workouts, insights..."
              aria-label="Search"
              className="pl-9 bg-[#0D0D0D] border-[#2A2A2A] text-[#F5F5F5] placeholder:text-[#B0B0B0]/60 focus-visible:ring-[#00D084]/40"
            />
          </div>
        </div>
        <div className="hidden lg:block text-sm text-[#B0B0B0]">
          Welcome back, <span className="text-[#F5F5F5] font-medium">Alex</span>
        </div>
        <div className="flex items-center gap-3 ml-auto">
          <button
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-[#B0B0B0] hover:text-[#F5F5F5] hover:bg-white/5 transition"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#1A1A1A]" />
          </button>
          <Avatar className="h-9 w-9 ring-2 ring-[#00D084]/30">
            <AvatarFallback className="bg-[#00D084]/10 text-[#00D084] font-semibold">A</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}