import { useEffect, useState } from 'react';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  className?: string;
  testId?: string;
}

export function VoiceInput({ onTranscript, className, testId }: VoiceInputProps) {
  const {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (transcript && !isListening) {
      onTranscript(transcript);
      resetTranscript();
      setIsOpen(false);
    }
  }, [transcript, isListening, onTranscript, resetTranscript]);

  useEffect(() => {
    if (!isOpen && isListening) {
      stopListening();
      resetTranscript();
    }
  }, [isOpen, isListening, stopListening, resetTranscript]);

  if (!isSupported) {
    return null;
  }

  const handleStart = () => {
    resetTranscript();
    startListening();
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className={className}
          data-testid={testId || 'button-voice-input'}
        >
          <Mic className="w-4 h-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72" data-testid="popover-voice-input">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isListening ? (
                <Mic className="w-4 h-4 text-primary animate-pulse" data-testid="icon-voice-listening" />
              ) : (
                <MicOff className="w-4 h-4 text-muted-foreground" data-testid="icon-voice-off" />
              )}
              <span className="text-sm font-medium">
                {isListening ? 'Listening...' : 'Voice Input'}
              </span>
            </div>
            <Button
              size="sm"
              variant={isListening ? 'destructive' : 'default'}
              onClick={isListening ? stopListening : handleStart}
              data-testid="button-toggle-voice-input"
            >
              {isListening ? 'Done' : 'Start'}
            </Button>
          </div>

          {(transcript || interimTranscript) && (
            <div className="space-y-2">
              {interimTranscript && (
                <div data-testid="text-voice-interim">
                  <p className="text-xs text-muted-foreground mb-1">Speaking:</p>
                  <p className="text-sm text-muted-foreground italic">{interimTranscript}</p>
                </div>
              )}
              {transcript && (
                <div data-testid="text-voice-transcript">
                  <p className="text-xs text-muted-foreground mb-1">Captured:</p>
                  <p className="text-sm">{transcript}</p>
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Click "Start" and speak. Click "Done" when finished to insert text.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
