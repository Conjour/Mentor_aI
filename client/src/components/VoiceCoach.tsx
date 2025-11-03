import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Volume2, VolumeX, Play, Pause, SkipForward, Loader2, Timer } from "lucide-react";
import { useVoiceCoach } from "@/hooks/useVoiceCoach";

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  restTime?: string;
}

interface VoiceCoachProps {
  exercises: Exercise[];
  className?: string;
}

export function VoiceCoach({ exercises, className }: VoiceCoachProps) {
  const {
    currentExercise,
    currentExerciseIndex,
    currentSet,
    isResting,
    restTimeRemaining,
    isActive,
    isSpeaking,
    isLoading,
    startWorkout,
    completeSet,
    skipRest,
    nextSet,
    togglePause,
    stopWorkout,
  } = useVoiceCoach({ exercises, autoProgress: false });

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = currentExercise 
    ? (currentSet / currentExercise.sets) * 100 
    : 0;

  return (
    <Card className={`p-4 ${className}`} data-testid="voice-coach">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-teal-500" />
            <h3 className="font-semibold">Voice Coach</h3>
          </div>
          {isActive && (
            <Badge variant="default" className="animate-pulse">
              Active
            </Badge>
          )}
        </div>

        {!isActive ? (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground mb-4">
              Get real-time voice guidance during your workout
            </p>
            <Button
              onClick={startWorkout}
              disabled={exercises.length === 0}
              data-testid="button-start-voice-coach"
            >
              <Play className="mr-2 h-4 w-4" />
              Start Voice Guidance
            </Button>
          </div>
        ) : (
          <>
            {/* Current Exercise Info */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Current Exercise</p>
                  <p className="font-medium" data-testid="text-current-exercise">
                    {currentExercise?.name || "Complete!"}
                  </p>
                </div>
                <Badge variant="outline">
                  {currentExerciseIndex + 1}/{exercises.length}
                </Badge>
              </div>

              {currentExercise && (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Set Progress</span>
                    <span className="font-medium" data-testid="text-set-progress">
                      {currentSet}/{currentExercise.sets}
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </>
              )}
            </div>

            {/* Rest Timer */}
            {isResting && (
              <div className="p-4 bg-muted/50 rounded-lg text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <Timer className="h-4 w-4 text-teal-500" />
                  <span className="text-xs text-muted-foreground">Resting</span>
                </div>
                <div className="text-3xl font-bold tabular-nums" data-testid="text-rest-timer">
                  {formatTime(restTimeRemaining)}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={skipRest}
                  data-testid="button-skip-rest"
                >
                  <SkipForward className="mr-2 h-3 w-3" />
                  Skip Rest
                </Button>
              </div>
            )}

            {/* Controls */}
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                size="icon"
                onClick={togglePause}
                disabled={isLoading || !isSpeaking}
                data-testid="button-pause-resume"
                title={isSpeaking ? "Pause" : "Resume"}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSpeaking ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>

              {currentExercise && !isResting && (
                <Button
                  variant="default"
                  onClick={completeSet}
                  data-testid="button-complete-set"
                >
                  Complete Set {currentSet}
                </Button>
              )}

              {currentExercise && !isResting && (
                <Button
                  variant="outline"
                  onClick={nextSet}
                  data-testid="button-skip-set"
                  title="Skip to next set/exercise"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              )}

              <Button
                variant="destructive"
                size="icon"
                onClick={stopWorkout}
                data-testid="button-stop-voice-coach"
                title="Stop Voice Coach"
              >
                <VolumeX className="h-4 w-4" />
              </Button>
            </div>

            {/* Next Up Preview */}
            {currentExercise && currentSet < currentExercise.sets && (
              <div className="text-xs text-center text-muted-foreground">
                Next: Set {currentSet + 1} of {currentExercise.sets}
              </div>
            )}
            {currentExercise && currentSet === currentExercise.sets && currentExerciseIndex < exercises.length - 1 && (
              <div className="text-xs text-center text-muted-foreground">
                Next: {exercises[currentExerciseIndex + 1]?.name}
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
