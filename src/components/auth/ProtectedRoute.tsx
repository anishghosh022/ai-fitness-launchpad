import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";

interface Props {
  children: ReactNode;
}

/**
 * Wraps protected pages. Redirects to /auth/login if no session is found
 * once the initial auth check completes. Shows a spinner during the check
 * (which is instant if a session is already in localStorage).
 */
export function ProtectedRoute({ children }: Props) {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) {
      navigate({ to: "/auth/login" });
    }
  }, [session, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#00D084]" />
      </div>
    );
  }

  if (!session) return null;

  return <>{children}</>;
}
