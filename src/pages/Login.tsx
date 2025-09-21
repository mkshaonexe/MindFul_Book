import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";

// Get admin emails from environment variables
const allowedEmails = new Set(
  import.meta.env.VITE_ADMIN_EMAILS?.split(',').map((email: string) => email.trim()) || []
);

// Admin credentials for username/password login
const ADMIN_CREDENTIALS = {
  username: import.meta.env.VITE_ADMIN_USERNAME || "admin420",
  password: import.meta.env.VITE_ADMIN_PASSWORD || "YGHB6578%^%*$*&(Itg"
};

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user?.email?.toLowerCase();
      if (email && allowedEmails.has(email)) {
        navigate("/admin", { replace: true });
      }
    });
  }, [navigate]);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + "/login",
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });
      if (error) throw error;
    } catch (err: any) {
      toast({
        title: "Login failed",
        description: err?.message || "Unable to authenticate with Google",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const signInWithPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      // Create a mock session for admin user
      try {
        setLoading(true);
        
        // Store admin session in localStorage
        const adminSession = {
          user: {
            id: 'admin-user',
            email: 'admin@mindfulbook.store',
            user_metadata: { username: 'admin420' }
          },
          access_token: 'admin-token-' + Date.now(),
          refresh_token: 'admin-refresh-' + Date.now(),
          expires_at: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
        };
        
        localStorage.setItem('admin-session', JSON.stringify(adminSession));
        
        toast({
          title: "Login successful",
          description: "Welcome, Admin!",
        });
        
        navigate("/admin", { replace: true });
      } catch (err: any) {
        toast({
          title: "Login failed",
          description: err?.message || "Unable to authenticate",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    } else {
      toast({
        title: "Invalid credentials",
        description: "Username or password is incorrect",
        variant: "destructive",
      });
    }
  };

  const signOut = async () => {
    // Clear both Supabase and admin sessions
    await supabase.auth.signOut();
    localStorage.removeItem('admin-session');
    toast({
      title: "Signed out",
      description: "You have been signed out successfully",
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center">Admin Login</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {!showPasswordForm ? (
            <>
              <Button onClick={signInWithGoogle} disabled={loading} className="w-full">
                {loading ? "Redirecting…" : "Continue with Google"}
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or
                  </span>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                onClick={() => setShowPasswordForm(true)}
                className="w-full"
              >
                Login with Username & Password
              </Button>
            </>
          ) : (
            <form onSubmit={signInWithPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Signing in..." : "Sign In"}
              </Button>
              
              <Button 
                type="button"
                variant="outline" 
                onClick={() => setShowPasswordForm(false)}
                className="w-full"
              >
                Back to Google Login
              </Button>
            </form>
          )}
          
          <Button variant="outline" onClick={signOut} className="w-full">
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;


