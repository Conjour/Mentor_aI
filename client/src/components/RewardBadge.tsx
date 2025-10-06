import { Badge } from "@/components/ui/badge";
import { LucideIcon } from "lucide-react";

interface RewardBadgeProps {
  icon: LucideIcon;
  name: string;
  description: string;
  unlocked?: boolean;
}

export function RewardBadge({ icon: Icon, name, description, unlocked = false }: RewardBadgeProps) {
  return (
    <div className="flex flex-col items-center gap-2 p-4">
      <div 
        className={`
          w-16 h-16 rounded-full flex items-center justify-center
          ${unlocked 
            ? 'bg-gradient-to-br from-chart-1 to-chart-2' 
            : 'bg-muted'
          }
        `}
      >
        <Icon className={`h-8 w-8 ${unlocked ? 'text-white' : 'text-muted-foreground'}`} />
      </div>
      <div className="text-center">
        <p className={`font-medium text-sm ${!unlocked && 'text-muted-foreground'}`}>{name}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {unlocked && (
        <Badge className="bg-chart-3 text-white text-xs">Unlocked</Badge>
      )}
    </div>
  );
}
