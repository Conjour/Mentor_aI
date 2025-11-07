import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LucideIcon } from "lucide-react";
import { useState } from "react";

interface ChallengeCardProps {
  title: string;
  description: string;
  category: string;
  icon: LucideIcon;
  difficulty: "easy" | "medium" | "hard";
  completed?: boolean;
  onComplete?: () => void;
  tags?: string[] | null;
}

const difficultyColors = {
  easy: "bg-chart-3/10 text-chart-3",
  medium: "bg-chart-4/10 text-chart-4",
  hard: "bg-destructive/10 text-destructive",
};

export function ChallengeCard({ 
  title, 
  description, 
  category, 
  icon: Icon, 
  difficulty,
  completed: initialCompleted = false,
  onComplete,
  tags
}: ChallengeCardProps) {
  const [completed, setCompleted] = useState(initialCompleted);

  const handleComplete = () => {
    setCompleted(true);
    onComplete?.();
    console.log('Challenge completed:', title);
  };

  return (
    <Card className={`p-6 ${completed ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-lg bg-primary/10 shrink-0">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1 space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold">{title}</h3>
              <Badge variant="outline" className={difficultyColors[difficulty]}>
                {difficulty}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary">{category}</Badge>
            {tags && tags.length > 0 && tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {!completed ? (
              <Button 
                size="sm" 
                onClick={handleComplete}
                data-testid={`button-complete-${title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                Accept Challenge
              </Button>
            ) : (
              <Badge className="bg-chart-3 text-white">
                Completed
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
