import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Mail, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function EmailVerificationBanner() {
  const { user, resendVerification } = useAuth();
  const { toast } = useToast();
  // Ephemeral dismiss - only for current page view, resets on reload (lenient mode)
  const [dismissed, setDismissed] = useState(false);
  const [isResending, setIsResending] = useState(false);

  // Only show banner if user exists, email is NOT verified, and not dismissed
  if (!user || user.emailVerified || dismissed) {
    return null;
  }

  const handleResend = async () => {
    setIsResending(true);
    try {
      await resendVerification();
      toast({
        title: "Verification Email Sent",
        description: "Please check your inbox for the verification link.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to resend verification email",
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Alert className="relative border-amber-500 bg-amber-50 dark:bg-amber-950/20 mb-4" data-testid="alert-email-verification">
      <Mail className="h-4 w-4 text-amber-600 dark:text-amber-500" />
      <AlertDescription className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 pr-8">
        <span className="text-sm text-amber-800 dark:text-amber-200 flex-1">
          Please verify your email address to access all features.
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleResend}
          disabled={isResending}
          className="border-amber-600 text-amber-700 hover:bg-amber-100 dark:border-amber-500 dark:text-amber-400 dark:hover:bg-amber-900/30"
          data-testid="button-resend-verification"
        >
          {isResending ? "Sending..." : "Resend Email"}
        </Button>
      </AlertDescription>
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 p-1 rounded-full hover:bg-amber-100 dark:hover:bg-amber-900/30"
        data-testid="button-dismiss-banner"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4 text-amber-600 dark:text-amber-500" />
      </button>
    </Alert>
  );
}
