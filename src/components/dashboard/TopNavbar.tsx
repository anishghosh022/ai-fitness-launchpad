import { Search, Bell, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth/AuthProvider";

function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function TopNavbar() {
  const { user, profile, signOut } = useAuth();

  const displayName = profile?.full_name ?? user?.user_metadata?.full_name ?? user?.email ?? "You";
  const initials = getInitials(profile?.full_name ?? user?.user_metadata?.full_name);
  const avatarUrl = profile?.avatar_url ?? user?.user_metadata?.avatar_url ?? null;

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
          Welcome back,{" "}
          <span className="text-[#F5F5F5] font-medium">{displayName.split(" ")[0]}</span>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <button
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-[#B0B0B0] hover:text-[#F5F5F5] hover:bg-white/5 transition"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#1A1A1A]" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label="User menu"
                className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D084]/50"
              >
                <Avatar className="h-9 w-9 ring-2 ring-[#00D084]/30">
                  {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                  <AvatarFallback className="bg-[#00D084]/10 text-[#00D084] font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-52 bg-[#1E1E1E] border-[#2A2A2A] text-[#F5F5F5]"
            >
              <DropdownMenuLabel className="font-normal">
                <p className="font-medium truncate">{displayName}</p>
                <p className="text-xs text-[#B0B0B0] truncate">{user?.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#2A2A2A]" />
              <DropdownMenuItem
                onClick={signOut}
                className="text-red-400 focus:text-red-400 focus:bg-red-500/10 cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
