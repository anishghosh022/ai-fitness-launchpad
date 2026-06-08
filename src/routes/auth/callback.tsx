import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [{ title: "Signing in — FORMAI" }],
  }),
  component: CallbackPage,
});

function CallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Supabase appends the access_token in the URL hash after OAuth redirect.
    // getSession() picks it up automatically and persists to localStorage.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate({ to: "/dashboard" });
      } else {
        navigate({ to: "/auth/login" });
      }
    });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-[#B0B0B0]">
        <Loader2 className="h-8 w-8 animate-spin text-[#00D084]" />
        <p className="text-sm">Finishing sign in…</p>
      </div>
    </div>
  );
}
