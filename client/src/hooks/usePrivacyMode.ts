import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import type { UserPreferences } from "@shared/schema";

export function usePrivacyMode() {
  const { user } = useAuth();

  const { data: preferences } = useQuery<UserPreferences | null>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const isPrivacyModeEnabled = preferences?.privacyMode || false;

  return { isPrivacyModeEnabled };
}
