import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useVoiceActivation } from '@/hooks/useVoiceActivation';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

const VOICE_COMMANDS: Record<string, { path?: string; action?: () => void; description: string }> = {
  'dashboard': { path: '/', description: 'Go to dashboard' },
  'home': { path: '/', description: 'Go to home' },
  'workout': { path: '/workout-plans', description: 'View workout plans' },
  'workouts': { path: '/workout-plans', description: 'View workout plans' },
  'exercise library': { path: '/exercise-library', description: 'Browse exercises' },
  'exercises': { path: '/exercise-library', description: 'Browse exercises' },
  'nutrition': { path: '/nutrition', description: 'Track nutrition' },
  'food': { path: '/nutrition', description: 'Track nutrition' },
  'calendar': { path: '/calendar', description: 'View calendar' },
  'schedule': { path: '/calendar', description: 'View calendar' },
  'challenges': { path: '/challenges', description: 'View challenges' },
  'habits': { path: '/habits', description: 'Track habits' },
  'mood': { path: '/mood-tracker', description: 'Track mood' },
  'mood tracker': { path: '/mood-tracker', description: 'Track mood' },
  'fasting': { path: '/fasting', description: 'Fasting tracker' },
  'fast': { path: '/fasting', description: 'Fasting tracker' },
  'biomarkers': { path: '/biomarkers', description: 'Track biomarkers' },
  'therapy': { path: '/therapy', description: 'Log therapy sessions' },
  'cold therapy': { path: '/therapy', description: 'Log therapy sessions' },
  'wallet': { path: '/crypto-wallet', description: 'View crypto wallet' },
  'crypto': { path: '/crypto-wallet', description: 'View crypto wallet' },
  'tokens': { path: '/crypto-wallet', description: 'View crypto wallet' },
  'marketplace': { path: '/marketplace', description: 'Browse marketplace' },
  'rewards': { path: '/marketplace', description: 'Browse marketplace' },
  'drug library': { path: '/drug-library', description: 'Drug information' },
  'drugs': { path: '/drug-library', description: 'Drug information' },
  'wellness tips': { path: '/wellness-tips', description: 'View wellness tips' },
  'tips': { path: '/wellness-tips', description: 'View wellness tips' },
  'nutrition fundamentals': { path: '/nutrition-fundamentals', description: 'Learn nutrition basics' },
  'recovery': { path: '/recovery-science', description: 'Recovery science' },
  'sleep': { path: '/sleep-science', description: 'Sleep science' },
  'hydration': { path: '/hydration-science', description: 'Hydration science' },
  'training principles': { path: '/training-principles', description: 'Training principles' },
  'mental performance': { path: '/mental-performance', description: 'Mental performance' },
  'injury prevention': { path: '/injury-prevention', description: 'Injury prevention' },
  'cardiovascular': { path: '/cardiovascular-health', description: 'Cardio health' },
  'cardio': { path: '/cardiovascular-health', description: 'Cardio health' },
  'mobility': { path: '/mobility-flexibility', description: 'Mobility training' },
  'flexibility': { path: '/mobility-flexibility', description: 'Mobility training' },
  'settings': { path: '/settings', description: 'Open settings' },
  'profile': { path: '/profile', description: 'View profile' },
  'analytics': { path: '/analytics', description: 'View analytics' },
  'leaderboard': { path: '/leaderboards', description: 'View leaderboards' },
  'accountability': { path: '/accountability', description: 'Accountability partners' },
  'crews': { path: '/crews', description: 'View crews' },
};

export function GlobalVoiceControl() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showCommands, setShowCommands] = useState(false);

  const handleCommand = (command: string) => {
    const lowerCommand = command.toLowerCase().trim();
    
    const matchedCommand = Object.entries(VOICE_COMMANDS).find(([key]) => 
      lowerCommand.includes(key)
    );

    if (matchedCommand) {
      const [commandKey, commandConfig] = matchedCommand;
      
      if (commandConfig.path) {
        setLocation(commandConfig.path);
        toast({
          title: 'Voice Command Executed',
          description: `Navigating to ${commandConfig.description}`,
        });
      } else if (commandConfig.action) {
        commandConfig.action();
        toast({
          title: 'Voice Command Executed',
          description: commandConfig.description,
        });
      }
    } else {
      toast({
        title: 'Command Not Recognized',
        description: `I didn't understand "${command}". Try saying "show commands" to see available options.`,
        variant: 'destructive',
      });
    }
  };

  const handleActivated = () => {
    toast({
      title: '🎤 Listening...',
      description: 'Say a command now',
    });
  };

  const {
    isActive,
    isListeningForWakeWord,
    isListeningForCommand,
    lastCommand,
    isSupported,
    startWakeWordListening,
    stopListening,
    manualActivate,
  } = useVoiceActivation({
    wakeWord: 'mentor',
    onActivated: handleActivated,
    onCommand: handleCommand,
    autoListen: false,
  });

  if (!isSupported) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {showCommands && (
        <div className="bg-card border rounded-lg p-4 shadow-lg max-w-sm max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">Voice Commands</h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowCommands(false)}
              data-testid="button-close-commands"
            >
              ×
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Say "Mentor" followed by any command:
          </p>
          <div className="space-y-1">
            {Object.entries(VOICE_COMMANDS).map(([key, config]) => (
              <div key={key} className="text-xs flex items-start gap-2">
                <Badge variant="outline" className="text-xs shrink-0">
                  {key}
                </Badge>
                <span className="text-muted-foreground">{config.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {(isListeningForWakeWord || isListeningForCommand || isActive) && (
          <Badge 
            variant={isActive || isListeningForCommand ? 'default' : 'secondary'}
            className="animate-pulse"
            data-testid="badge-voice-status"
          >
            {isActive || isListeningForCommand ? '🎤 Listening for command...' : '👂 Listening for "Mentor"...'}
          </Badge>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowCommands(!showCommands)}
          data-testid="button-show-commands"
          title="View available voice commands"
        >
          <Volume2 className="w-4 h-4" />
        </Button>

        <Button
          size="default"
          variant={isListeningForWakeWord || isListeningForCommand || isActive ? 'destructive' : 'default'}
          onClick={isListeningForWakeWord || isListeningForCommand || isActive ? stopListening : startWakeWordListening}
          data-testid="button-toggle-voice-control"
          className="shadow-lg"
        >
          {isListeningForWakeWord || isListeningForCommand || isActive ? (
            <>
              <MicOff className="w-4 h-4 mr-2" />
              Stop Voice Control
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 mr-2" />
              Start Voice Control
            </>
          )}
        </Button>

        <Button
          size="icon"
          variant="secondary"
          onClick={manualActivate}
          disabled={!isListeningForWakeWord && !isActive}
          data-testid="button-manual-activate"
          title="Skip wake word and speak command"
        >
          <Mic className="w-4 h-4" />
        </Button>
      </div>

      {lastCommand && (
        <Badge variant="outline" className="text-xs" data-testid="badge-last-command">
          Last: "{lastCommand}"
        </Badge>
      )}
    </div>
  );
}
