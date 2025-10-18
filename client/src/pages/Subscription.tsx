import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Check, Sparkles, Zap, Crown, AlertCircle } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Vite only exposes variables that START with VITE_
// In testing mode, we expect VITE_STRIPE_PUBLIC_KEY to contain the test key
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || '';
console.log('Stripe Public Key configured:', stripePublicKey ? 'Yes (key present)' : 'No (missing)');

// Load Stripe with error handling
const stripePromise = stripePublicKey ? loadStripe(stripePublicKey).catch(err => {
  console.error('Failed to load Stripe.js:', err);
  return null;
}) : Promise.resolve(null);

interface SubscriptionStatus {
  subscribed: boolean;
  tier: string;
  status: string | null;
  currentPeriodEnd?: number;
  cancelAtPeriodEnd?: boolean;
}

const freeTierFeatures = [
  "Basic health metrics tracking",
  "Daily mood & energy logging",
  "Water & step tracking",
  "Basic workout logging",
  "Nutrition tracking",
  "Challenge system",
  "Habit tracking",
  "Calendar view",
];

const premiumTierFeatures = [
  "Everything in Free",
  "Advanced AI coaching & insights",
  "Unlimited AI conversations",
  "WHOOP & Strava integration",
  "Advanced analytics dashboard",
  "Training load analysis (ATL/CTL/TSB)",
  "Workout session save/resume",
  "Pre-built workout programs",
  "Exercise performance tracking",
  "Biohacking features (fasting, biomarkers)",
  "Barcode scanning for nutrition",
  "OCR receipt scanning",
  "Priority customer support",
  "Ad-free experience",
];

function CheckoutForm({ clientSecret, onSuccess }: { clientSecret: string; onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/subscription?success=true`,
      },
    });

    if (error) {
      toast({
        title: "Payment failed",
        description: error.message,
        variant: "destructive",
      });
      setProcessing(false);
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button
        type="submit"
        disabled={!stripe || processing}
        className="w-full"
        data-testid="button-confirm-payment"
      >
        {processing ? "Processing..." : "Subscribe Now"}
      </Button>
    </form>
  );
}

export default function Subscription() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showCheckout, setShowCheckout] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const { data: subscriptionStatus, isLoading } = useQuery<SubscriptionStatus>({
    queryKey: ["/api/subscription"],
    enabled: !!user,
  });

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      // Check if Stripe is available
      if (!stripePublicKey) {
        throw new Error("Stripe is not configured. Subscription payments are temporarily unavailable.");
      }
      const response = await apiRequest("POST", "/api/subscribe", {});
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.alreadySubscribed) {
        toast({
          title: "Already subscribed",
          description: "You already have an active subscription",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/subscription"] });
      } else {
        setClientSecret(data.clientSecret);
        setShowCheckout(true);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Subscription temporarily unavailable",
        description: error.message || "Failed to create subscription. Please try again later.",
        variant: "destructive",
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/subscription/cancel", {});
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscription cancelled",
        description: "Your subscription will end at the current billing period",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscription"] });
    },
    onError: () => {
      toast({
        title: "Cancellation failed",
        description: "Failed to cancel subscription",
        variant: "destructive",
      });
    },
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/subscription/portal", {});
      return await response.json();
    },
    onSuccess: (data) => {
      window.location.href = data.url;
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to open billing portal",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">Loading subscription...</div>
      </div>
    );
  }

  const isSubscribed = subscriptionStatus?.subscribed;
  const currentPeriodEnd = subscriptionStatus?.currentPeriodEnd
    ? new Date(subscriptionStatus.currentPeriodEnd * 1000).toLocaleDateString()
    : null;

  if (showCheckout && clientSecret) {
    if (!stripePromise) {
      return (
        <div className="container max-w-2xl mx-auto p-4 sm:p-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Stripe is not configured. Please contact support to complete your subscription.
            </AlertDescription>
          </Alert>
          <Button
            variant="outline"
            onClick={() => setShowCheckout(false)}
            className="mt-4"
            data-testid="button-back"
          >
            Go Back
          </Button>
        </div>
      );
    }

    return (
      <div className="container max-w-2xl mx-auto p-4 sm:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-primary" />
              Complete Your Subscription
            </CardTitle>
            <CardDescription>
              Enter your payment details to unlock premium features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm
                clientSecret={clientSecret}
                onSuccess={() => {
                  setShowCheckout(false);
                  queryClient.invalidateQueries({ queryKey: ["/api/subscription"] });
                  toast({
                    title: "Welcome to Premium!",
                    description: "Your subscription is now active",
                  });
                }}
              />
            </Elements>
          </CardContent>
          <CardFooter>
            <Button
              variant="ghost"
              onClick={() => setShowCheckout(false)}
              className="w-full"
              data-testid="button-cancel-checkout"
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold">
          Choose Your Wellness Journey
        </h1>
        <p className="text-muted-foreground text-lg">
          Unlock your full potential with MentoraI Premium
        </p>
      </div>

      {!stripePublicKey && (
        <Alert data-testid="alert-stripe-config">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Note:</strong> Payment processing is currently being configured. The subscription system is ready, but online payments are temporarily unavailable. Please check back soon or contact support for alternative payment methods.
          </AlertDescription>
        </Alert>
      )}

      {isSubscribed && (
        <Alert data-testid="alert-active-subscription">
          <Sparkles className="h-4 w-4" />
          <AlertDescription>
            You're currently on the <strong>Premium</strong> plan.
            {currentPeriodEnd && ` Renews on ${currentPeriodEnd}.`}
            {subscriptionStatus?.cancelAtPeriodEnd && " Your subscription will end on this date."}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="relative">
          <CardHeader className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Zap className="w-6 h-6 text-muted-foreground" />
              Free
            </CardTitle>
            <CardDescription>
              Start your wellness journey with essential features
            </CardDescription>
            <div className="pt-4">
              <div className="text-4xl font-bold">$0</div>
              <div className="text-sm text-muted-foreground">forever</div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {freeTierFeatures.map((feature, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button
              variant="outline"
              className="w-full"
              disabled={!isSubscribed}
              data-testid="button-free-plan"
            >
              {isSubscribed ? "Current Plan" : "Already Active"}
            </Button>
          </CardFooter>
        </Card>

        <Card className="relative border-primary shadow-lg">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <Badge className="text-xs px-3 py-1" data-testid="badge-popular">
              Most Popular
            </Badge>
          </div>
          <CardHeader className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Crown className="w-6 h-6 text-primary" />
              Premium
            </CardTitle>
            <CardDescription>
              Advanced AI coaching and comprehensive wellness tracking
            </CardDescription>
            <div className="pt-4">
              <div className="text-4xl font-bold">$9.99</div>
              <div className="text-sm text-muted-foreground">per month</div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {premiumTierFeatures.map((feature, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            {isSubscribed ? (
              <>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => portalMutation.mutate()}
                  disabled={portalMutation.isPending}
                  data-testid="button-manage-subscription"
                >
                  Manage Subscription
                </Button>
                {!subscriptionStatus?.cancelAtPeriodEnd && (
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => cancelMutation.mutate()}
                    disabled={cancelMutation.isPending}
                    data-testid="button-cancel-subscription"
                  >
                    Cancel Subscription
                  </Button>
                )}
              </>
            ) : (
              <Button
                className="w-full"
                onClick={() => subscribeMutation.mutate()}
                disabled={subscribeMutation.isPending}
                data-testid="button-upgrade-premium"
              >
                {subscribeMutation.isPending ? "Processing..." : "Upgrade to Premium"}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-1">Can I cancel anytime?</h3>
            <p className="text-sm text-muted-foreground">
              Yes, you can cancel your subscription at any time. You'll continue to have access to
              premium features until the end of your current billing period.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-1">What payment methods do you accept?</h3>
            <p className="text-sm text-muted-foreground">
              We accept all major credit cards and debit cards through Stripe's secure payment
              processing.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-1">Will my data be safe?</h3>
            <p className="text-sm text-muted-foreground">
              Absolutely. We use industry-standard encryption and never share your personal health
              data with third parties.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
