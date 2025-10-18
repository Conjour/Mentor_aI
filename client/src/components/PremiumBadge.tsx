import { Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSubscription } from "@/hooks/useSubscription";
import { useLocation } from "wouter";

interface PremiumBadgeProps {
  showUpgrade?: boolean;
  className?: string;
}

export function PremiumBadge({ showUpgrade = false, className = "" }: PremiumBadgeProps) {
  const [, setLocation] = useLocation();
  const { isPremium } = useSubscription();

  if (isPremium) return null;

  if (showUpgrade) {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={() => setLocation("/subscription")}
        className={`gap-1 ${className}`}
        data-testid="button-upgrade-badge"
      >
        <Crown className="w-3 h-3 text-primary" />
        Upgrade to Premium
      </Button>
    );
  }

  return (
    <Badge variant="secondary" className={`gap-1 ${className}`} data-testid="badge-premium">
      <Crown className="w-3 h-3" />
      Premium
    </Badge>
  );
}

export function PremiumFeatureGate({ 
  children, 
  fallback 
}: { 
  children: React.ReactNode; 
  fallback?: React.ReactNode;
}) {
  const { isPremium, isLoading } = useSubscription();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return <div className="animate-pulse text-muted-foreground">Loading...</div>;
  }

  if (!isPremium) {
    return fallback || (
      <div className="text-center p-8 space-y-4">
        <Crown className="w-12 h-12 mx-auto text-primary" />
        <h3 className="text-xl font-semibold">Premium Feature</h3>
        <p className="text-muted-foreground">
          This feature is only available to premium subscribers
        </p>
        <Button onClick={() => setLocation("/subscription")} data-testid="button-upgrade-now">
          Upgrade to Premium
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
