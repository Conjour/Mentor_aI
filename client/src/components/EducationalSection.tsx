import { SpeakButton } from "@/components/SpeakButton";
import { Card } from "@/components/ui/card";
import { ReactNode } from "react";

interface EducationalSectionProps {
  title: string;
  content: string;
  children?: ReactNode;
  icon?: ReactNode;
  variant?: "default" | "card";
}

export function EducationalSection({ 
  title, 
  content, 
  children, 
  icon,
  variant = "default" 
}: EducationalSectionProps) {
  const headerContent = (
    <div className="flex items-center justify-between gap-2 mb-4">
      <div className="flex items-center gap-2 flex-1">
        {icon}
        <h2 className="text-2xl font-bold">{title}</h2>
      </div>
      <SpeakButton text={`${title}. ${content}`} data-testid={`button-speak-${title.toLowerCase().replace(/\s+/g, '-')}`} />
    </div>
  );

  if (variant === "card") {
    return (
      <Card className="p-6">
        {headerContent}
        {children}
      </Card>
    );
  }

  return (
    <div>
      {headerContent}
      {children}
    </div>
  );
}
