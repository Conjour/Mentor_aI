import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";

interface SubscriptionStatus {
  subscribed: boolean;
  tier: string;
  status: string | null;
  currentPeriodEnd?: number;
  cancelAtPeriodEnd?: boolean;
}

export function useSubscription() {
  const { user } = useAuth();

  const { data: subscription, isLoading } = useQuery<SubscriptionStatus>({
    queryKey: ["/api/subscription"],
    enabled: !!user,
  });

  const isPremium = subscription?.subscribed || subscription?.tier === 'premium';
  const isFree = !isPremium;

  return {
    subscription,
    isPremium,
    isFree,
    isLoading,
    tier: subscription?.tier || 'free',
    status: subscription?.status,
  };
}
