import { Button } from "@/components/ui/button";
import { Volume2, Pause, Play, VolumeX } from "lucide-react";
import { useSpeech } from "@/hooks/useSpeech";

interface SpeakButtonProps {
  text: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  testId?: string;
}

export function SpeakButton({ text, variant = "ghost", size = "icon", className, testId }: SpeakButtonProps) {
  const { speak, pause, resume, stop, isSpeaking, isPaused, isSupported } = useSpeech();

  if (!isSupported) {
    return null;
  }

  const handleClick = () => {
    if (!isSpeaking) {
      speak(text);
    } else if (isPaused) {
      resume();
    } else {
      pause();
    }
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    stop();
  };

  return (
    <div className="flex gap-1">
      <Button
        variant={variant}
        size={size}
        onClick={handleClick}
        className={className}
        data-testid={testId || "button-speak"}
        title={!isSpeaking ? "Read aloud" : isPaused ? "Resume" : "Pause"}
      >
        {!isSpeaking ? (
          <Volume2 className="h-4 w-4" />
        ) : isPaused ? (
          <Play className="h-4 w-4" />
        ) : (
          <Pause className="h-4 w-4" />
        )}
      </Button>
      {isSpeaking && (
        <Button
          variant={variant}
          size={size}
          onClick={handleStop}
          className={className}
          data-testid={testId ? `${testId}-stop` : "button-speak-stop"}
          title="Stop"
        >
          <VolumeX className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
