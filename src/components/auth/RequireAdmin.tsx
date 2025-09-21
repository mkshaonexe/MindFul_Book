import { ReactNode, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";

// Get admin emails from environment variables
const ALLOWED_ADMIN_EMAILS: ReadonlySet<string> = new Set(
  import.meta.env.VITE_ADMIN_EMAILS?.split(',').map((email: string) => email.trim()) || []
);

interface RequireAdminProps {
  children: ReactNode;
}

const RequireAdmin = ({ children }: RequireAdminProps) => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const check = async () => {
      try {
        // First check for admin session in localStorage
        const adminSession = localStorage.getItem('admin-session');
        if (adminSession) {
          try {
            const session = JSON.parse(adminSession);
            const now = Date.now();
            
            // Check if session is still valid (not expired)
            if (session.expires_at && session.expires_at > now) {
              if (isMounted) setChecking(false);
              return; // Admin session is valid, allow access
            } else {
              // Session expired, remove it
              localStorage.removeItem('admin-session');
            }
          } catch (e) {
            // Invalid session data, remove it
            localStorage.removeItem('admin-session');
          }
        }

        // Then check Supabase auth
        const { data } = await supabase.auth.getSession();
        const email = data.session?.user?.email?.toLowerCase();
        const isAllowed = !!email && ALLOWED_ADMIN_EMAILS.has(email);

        if (!isAllowed) {
          navigate("/login", { replace: true });
          return;
        }
      } finally {
        if (isMounted) setChecking(false);
      }
    };

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      check();
    });

    check();

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Checking admin access…</div>
      </div>
    );
  }

  return <>{children}</>;
};

export default RequireAdmin;


