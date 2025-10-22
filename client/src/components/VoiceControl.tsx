import { useEffect, useState } from 'react';
import { useVoiceActivation } from '@/hooks/useVoiceActivation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff } from 'lucide-react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

interface VoiceControlProps {
  onClose?: () => void;
}

export function VoiceControl({ onClose }: VoiceControlProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleActivated = () => {
    toast({
      title: '🎤 Mentor Activated',
      description: 'Say your command now',
    });
  };

  const handleCommand = (command: string) => {
    processCommand(command.toLowerCase().trim());
  };

  const {
    isActive,
    isListeningForWakeWord,
    isListeningForCommand,
    lastCommand,
    isSupported,
    startWakeWordListening,
    stopListening,
  } = useVoiceActivation({
    wakeWord: 'mentor',
    onActivated: handleActivated,
    onCommand: handleCommand,
    autoListen: false,
  });

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  const processCommand = (command: string) => {
    if (command === 'stop listening' || command === 'close voice control' || command === 'stop' || command === 'close') {
      stopListening();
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
      'fasting': '/fasting',
      'biomarkers': '/biomarkers',
      'therapy': '/therapy',
      'wallet': '/crypto-wallet',
      'crypto': '/crypto-wallet',
      'marketplace': '/marketplace',
      'drug library': '/drug-library',
      'wellness tips': '/wellness-tips',
      'recovery science': '/recovery-science',
      'sleep science': '/sleep-science',
      'hydration science': '/hydration-science',
      'training principles': '/training-principles',
      'mental performance': '/mental-performance',
      'injury prevention': '/injury-prevention',
      'cardiovascular health': '/cardiovascular-health',
      'mobility flexibility': '/mobility-flexibility',
      'nutrition fundamentals': '/nutrition-fundamentals',
      'leaderboards': '/leaderboards',
      'accountability': '/accountability',
      'crews': '/crews',
      'analytics': '/analytics',
      'settings': '/settings',
    };

    if (navigationCommands[command]) {
      const path = navigationCommands[command];
      setLocation(path);
      toast({
        title: 'Navigation',
        description: `Navigating to ${path}`,
      });
      stopListening();
      if (onClose) onClose();
      return;
    }

    toast({
      title: 'Command Not Recognized',
      description: `I didn't understand "${command}"`,
      variant: 'destructive',
    });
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

  const isListening = isListeningForWakeWord || isListeningForCommand || isActive;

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
          onClick={isListening ? stopListening : startWakeWordListening}
          data-testid="button-toggle-listening"
        >
          {isListening ? 'Stop' : 'Start Listening'}
        </Button>
      </div>

      {isListening && (
        <div className="space-y-2">
          <Badge 
            variant={isActive || isListeningForCommand ? 'default' : 'secondary'}
            className="w-full justify-center"
            data-testid="badge-listening-status"
          >
            {isActive || isListeningForCommand ? '🎤 Say your command' : '👂 Say "Mentor" to activate'}
          </Badge>
        </div>
      )}

      {lastCommand && (
        <div data-testid="text-last-command">
          <p className="text-xs text-muted-foreground mb-1">Last Command:</p>
          <p className="text-sm">"{lastCommand}"</p>
        </div>
      )}

      <div>
        <p className="text-xs text-muted-foreground mb-2">How to use:</p>
        <div className="space-y-1 text-xs text-muted-foreground">
          <p data-testid="text-command-wake">1. Click "Start Listening"</p>
          <p data-testid="text-command-activate">2. Say "<strong className="text-foreground">Mentor</strong>" to activate</p>
          <p data-testid="text-command-speak">3. Then say your command (e.g., "dashboard", "workout", "nutrition")</p>
        </div>
      </div>

      <div>
        <p className="text-xs text-muted-foreground mb-2">Available Commands:</p>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <Badge variant="outline" className="text-xs justify-start">dashboard</Badge>
          <Badge variant="outline" className="text-xs justify-start">nutrition</Badge>
          <Badge variant="outline" className="text-xs justify-start">workout</Badge>
          <Badge variant="outline" className="text-xs justify-start">calendar</Badge>
          <Badge variant="outline" className="text-xs justify-start">challenges</Badge>
          <Badge variant="outline" className="text-xs justify-start">habits</Badge>
          <Badge variant="outline" className="text-xs justify-start">wallet</Badge>
          <Badge variant="outline" className="text-xs justify-start">marketplace</Badge>
        </div>
      </div>
    </Card>
  );
}
