import { usePrivacyMode } from "@/hooks/usePrivacyMode";
import { cn } from "@/lib/utils";

interface PrivateDataProps {
  children: React.ReactNode;
  className?: string;
}

export function PrivateData({ children, className }: PrivateDataProps) {
  const { isPrivacyModeEnabled } = usePrivacyMode();

  if (!isPrivacyModeEnabled) {
    return <>{children}</>;
  }

  return (
    <span 
      className={cn(
        "relative inline-block filter blur-sm select-none transition-all",
        "hover:blur-none hover:filter-none",
        className
      )}
      title="Privacy mode enabled - hover to reveal"
    >
      {children}
    </span>
  );
}
