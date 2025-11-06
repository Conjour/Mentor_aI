import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function VerifyEmail() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");

      if (!token) {
        setStatus("error");
        setMessage("Verification token is missing. Please check your email link.");
        return;
      }

      try {
        const res = await fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`, {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          const error = await res.json();
          throw new Error(error.error || "Verification failed");
        }

        const data = await res.json();
        
        if (user && data.user) {
          const updatedUser = { ...user, emailVerified: true };
          localStorage.setItem("user", JSON.stringify(updatedUser));
          window.dispatchEvent(new CustomEvent("user-updated", { detail: updatedUser }));
        }

        setStatus("success");
        setMessage(data.message || "Email verified successfully!");
        
        setTimeout(() => {
          setLocation("/");
        }, 3000);
      } catch (error: any) {
        setStatus("error");
        setMessage(error.message || "Failed to verify email. The link may have expired.");
      }
    };

    verifyEmail();
  }, [user, setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {status === "loading" && (
            <>
              <div className="mx-auto w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-2">
                <Loader2 className="w-6 h-6 text-primary-foreground animate-spin" />
              </div>
              <CardTitle>Verifying Your Email</CardTitle>
              <CardDescription>Please wait while we verify your email address...</CardDescription>
            </>
          )}
          
          {status === "success" && (
            <>
              <div className="mx-auto w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-green-600 dark:text-green-500">Email Verified!</CardTitle>
              <CardDescription>{message}</CardDescription>
            </>
          )}
          
          {status === "error" && (
            <>
              <div className="mx-auto w-12 h-12 bg-destructive rounded-full flex items-center justify-center mb-2">
                <XCircle className="w-6 h-6 text-destructive-foreground" />
              </div>
              <CardTitle className="text-destructive">Verification Failed</CardTitle>
              <CardDescription>{message}</CardDescription>
            </>
          )}
        </CardHeader>
        
        {status !== "loading" && (
          <CardContent className="flex flex-col gap-4">
            {status === "success" ? (
              <div className="text-center text-sm text-muted-foreground">
                Redirecting you to the dashboard...
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Button onClick={() => setLocation("/")} data-testid="button-go-home">
                  Go to Dashboard
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setLocation("/login")}
                  data-testid="button-go-login"
                >
                  Back to Login
                </Button>
              </div>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}
