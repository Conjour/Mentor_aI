import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Sparkles, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function ChooseUsername() {
  const [username, setUsername] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user?.username) {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  useEffect(() => {
    if (!username || username.length < 3) {
      setIsAvailable(null);
      setError("");
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsChecking(true);
      setError("");
      
      try {
        const response = await fetch(`/api/check-username/${encodeURIComponent(username)}`);
        const data = await response.json();
        
        if (data.error) {
          setError(data.error);
          setIsAvailable(false);
        } else {
          setIsAvailable(data.available);
          if (!data.available) {
            setError("Username already taken");
          }
        }
      } catch (err) {
        setError("Failed to check username");
        setIsAvailable(false);
      } finally {
        setIsChecking(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [username]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || username.length < 3) {
      setError("Username must be at least 3 characters");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError("Username can only contain letters, numbers, and underscores");
      return;
    }

    if (!isAvailable) {
      setError("Please choose an available username");
      return;
    }

    if (!user?.id) {
      setError("User not authenticated");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest("POST", `/api/users/${user.id}/username`, { username });

      toast({
        title: "Success!",
        description: `Your username has been set to @${username}`,
      });

      // Manually update localStorage and trigger user-updated event
      const res = await fetch("/api/me", { credentials: "include" });
      if (res.ok) {
        const userData = await res.json();
        localStorage.setItem("user", JSON.stringify(userData));
        window.dispatchEvent(new CustomEvent("user-updated", { detail: userData }));
      }

      setLocation("/");
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to set username",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-teal-50 via-purple-50 to-blue-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-teal-900/20">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-purple-500 flex items-center justify-center mb-4">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">Choose Your Username</CardTitle>
          <CardDescription>
            Pick a unique username to complete your profile
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <Input
                  id="username"
                  data-testid="input-username"
                  placeholder="your_username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  className="pr-10"
                  autoFocus
                />
                {isChecking && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                )}
                {!isChecking && isAvailable === true && username.length >= 3 && (
                  <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" data-testid="icon-available" />
                )}
                {!isChecking && isAvailable === false && username.length >= 3 && (
                  <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-destructive" data-testid="icon-unavailable" />
                )}
              </div>
              {error && (
                <p className="text-sm text-destructive" data-testid="text-error">{error}</p>
              )}
              {isAvailable && username.length >= 3 && !error && (
                <p className="text-sm text-green-600 dark:text-green-400" data-testid="text-success">
                  ✓ Username is available!
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                3+ characters • Letters, numbers, and underscores only
              </p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={!isAvailable || isSubmitting || isChecking}
              data-testid="button-submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Setting Username...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
