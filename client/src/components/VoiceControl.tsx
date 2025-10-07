import { useEffect, useState } from 'react';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, MicOff } from 'lucide-react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

interface VoiceControlProps {
  onClose?: () => void;
}

export function VoiceControl({ onClose }: VoiceControlProps) {
  const {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [lastCommand, setLastCommand] = useState('');

  useEffect(() => {
    if (transcript) {
      processCommand(transcript.toLowerCase().trim());
    }
  }, [transcript]);

  useEffect(() => {
    if (!isListening) {
      setLastCommand('');
    }
  }, [isListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  const processCommand = (command: string) => {
    if (command === lastCommand) {
      resetTranscript();
      return;
    }
    setLastCommand(command);

    if (command === 'stop listening' || command === 'close voice control' || command === 'stop' || command === 'close') {
      stopListening();
      resetTranscript();
      if (onClose) onClose();
      toast({
        title: 'Voice Control',
        description: 'Stopped listening',
      });
      return;
    }

    const navigationCommands: Record<string, string> = {
      'go to dashboard': '/',
      'show dashboard': '/',
      'open dashboard': '/',
      'dashboard': '/',
      'go to nutrition': '/nutrition',
      'show nutrition': '/nutrition',
      'open nutrition': '/nutrition',
      'nutrition': '/nutrition',
      'go to workout': '/workout',
      'show workout': '/workout',
      'open workout': '/workout',
      'workout': '/workout',
      'show workout plans': '/workout',
      'go to workout plans': '/workout',
      'workout plans': '/workout',
      'go to chat': '/nutritionist',
      'show chat': '/nutritionist',
      'open chat': '/nutritionist',
      'chat': '/nutritionist',
      'show nutritionist': '/nutritionist',
      'go to nutritionist': '/nutritionist',
      'nutritionist': '/nutritionist',
      'go to track': '/track',
      'show track': '/track',
      'open track': '/track',
      'track': '/track',
      'go to tracking': '/track',
      'show tracking': '/track',
      'tracking': '/track',
      'go to planner': '/planner',
      'show planner': '/planner',
      'open planner': '/planner',
      'planner': '/planner',
      'go to steps': '/steps',
      'show steps': '/steps',
      'open steps': '/steps',
      'steps': '/steps',
      'go to step counter': '/steps',
      'show step counter': '/steps',
      'step counter': '/steps',
      'go to notes': '/notes',
      'show notes': '/notes',
      'open notes': '/notes',
      'notes': '/notes',
      'go to habits': '/habits',
      'show habits': '/habits',
      'open habits': '/habits',
      'habits': '/habits',
      'habit tracker': '/habits',
      'go to habit tracker': '/habits',
      'show habit tracker': '/habits',
      'go to tips': '/tips',
      'show tips': '/tips',
      'open tips': '/tips',
      'tips': '/tips',
      'go to markets': '/markets',
      'show markets': '/markets',
      'open markets': '/markets',
      'markets': '/markets',
      'go to crypto': '/markets',
      'show crypto': '/markets',
      'crypto': '/markets',
      'go to challenges': '/challenges',
      'show challenges': '/challenges',
      'open challenges': '/challenges',
      'challenges': '/challenges',
      'go to reflection': '/reflection',
      'show reflection': '/reflection',
      'open reflection': '/reflection',
      'reflection': '/reflection',
      'go to reflections': '/reflection',
      'show reflections': '/reflection',
      'reflections': '/reflection',
      'go to profile': '/profile',
      'show profile': '/profile',
      'open profile': '/profile',
      'profile': '/profile',
      'go to reminders': '/reminders',
      'show reminders': '/reminders',
      'open reminders': '/reminders',
      'reminders': '/reminders',
      'go to mood insights': '/mood-insights',
      'show mood insights': '/mood-insights',
      'open mood insights': '/mood-insights',
      'mood insights': '/mood-insights',
      'mood': '/mood-insights',
    };

    if (navigationCommands[command]) {
      const path = navigationCommands[command];
      setLocation(path);
      toast({
        title: 'Navigation',
        description: `Going to ${path}`,
      });
      resetTranscript();
      stopListening();
      if (onClose) onClose();
      return;
    }

    resetTranscript();
  };

  if (!isSupported) {
    return (
      <Card className="p-4" data-testid="card-voice-unsupported">
        <p className="text-sm text-muted-foreground">
          Speech recognition is not supported in your browser. Please use Chrome or Safari.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-4" data-testid="card-voice-control">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isListening ? (
            <Mic className="w-5 h-5 text-primary animate-pulse" data-testid="icon-mic-listening" />
          ) : (
            <MicOff className="w-5 h-5 text-muted-foreground" data-testid="icon-mic-off" />
          )}
          <span className="font-medium text-sm">
            {isListening ? 'Listening...' : 'Voice Control'}
          </span>
        </div>
        <Button
          size="sm"
          variant={isListening ? 'destructive' : 'default'}
          onClick={isListening ? stopListening : startListening}
          data-testid="button-toggle-listening"
        >
          {isListening ? 'Stop' : 'Start Listening'}
        </Button>
      </div>

      {(transcript || interimTranscript) && (
        <div className="space-y-2">
          {transcript && (
            <div data-testid="text-transcript">
              <p className="text-xs text-muted-foreground mb-1">Recognized:</p>
              <p className="text-sm">{transcript}</p>
            </div>
          )}
          {interimTranscript && (
            <div data-testid="text-interim">
              <p className="text-xs text-muted-foreground mb-1">Listening:</p>
              <p className="text-sm text-muted-foreground italic">{interimTranscript}</p>
            </div>
          )}
        </div>
      )}

      <div>
        <p className="text-xs text-muted-foreground mb-2">Voice Commands:</p>
        <div className="space-y-1 text-xs">
          <p data-testid="text-command-navigation">"Go to [dashboard/nutrition/workout/chat/track/planner/tips/markets/challenges/reflection/profile]"</p>
          <p data-testid="text-command-stop">"Stop listening" or "Close voice control"</p>
        </div>
      </div>
    </Card>
  );
}
