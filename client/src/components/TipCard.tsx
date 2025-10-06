import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lightbulb, ExternalLink } from "lucide-react";

interface TipCardProps {
  title: string;
  content: string;
  category: string;
  source?: string;
}

export function TipCard({ title, content, category, source }: TipCardProps) {
  return (
    <Card className="p-6 hover-elevate">
      <div className="flex gap-4">
        <div className="p-2 rounded-lg bg-chart-4/10 shrink-0 h-fit">
          <Lightbulb className="h-5 w-5 text-chart-4" />
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold">{title}</h3>
              <Badge variant="secondary">{category}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{content}</p>
          </div>
          {source && (
            <Button variant="ghost" size="sm" className="h-8 -ml-2" data-testid="button-view-source">
              <ExternalLink className="h-3 w-3 mr-1" />
              View Research
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
