import { useState, useCallback, useRef, useEffect } from 'react';
import { useSpeech } from './useSpeech';

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  restTime?: string;
}

interface VoiceCoachConfig {
  exercises: Exercise[];
  autoProgress?: boolean;
}

export function useVoiceCoach({ exercises, autoProgress = false }: VoiceCoachConfig) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  const [announcement, setAnnouncement] = useState<string>("");
  const [isActive, setIsActive] = useState(false);
  
  const restTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const { speak, isSpeaking, isLoading, pause, resume, stop } = useSpeech(announcement);

  const currentExercise = exercises[currentExerciseIndex];

  // Parse rest time string (e.g., "60s", "2min") to seconds
  const parseRestTime = (restTime?: string): number => {
    if (!restTime) return 60; // default 1 minute
    const match = restTime.match(/(\d+)(s|min|sec)/i);
    if (!match) return 60;
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    return unit.startsWith('min') ? value * 60 : value;
  };

  // Clear rest timer
  const clearRestTimer = useCallback(() => {
    if (restTimerRef.current) {
      clearInterval(restTimerRef.current);
      restTimerRef.current = null;
    }
  }, []);

  // Start rest timer
  const startRestTimer = useCallback((seconds: number) => {
    setIsResting(true);
    setRestTimeRemaining(seconds);
    
    clearRestTimer();
    
    restTimerRef.current = setInterval(() => {
      setRestTimeRemaining(prev => {
        if (prev <= 1) {
          clearRestTimer();
          setIsResting(false);
          if (autoProgress) {
            // Auto-progress to next set
            setTimeout(() => nextSet(), 1000);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [autoProgress, clearRestTimer]);

  // Announce exercise
  const announceExercise = useCallback(() => {
    if (!currentExercise) return;
    const message = `Starting ${currentExercise.name}. ${currentExercise.sets} sets of ${currentExercise.reps} reps. Let's go!`;
    setAnnouncement(message);
    setTimeout(() => speak(), 100);
  }, [currentExercise, speak]);

  // Announce set
  const announceSet = useCallback((setNum: number) => {
    if (!currentExercise) return;
    const message = `Set ${setNum} of ${currentExercise.sets}. ${currentExercise.reps} reps. Begin!`;
    setAnnouncement(message);
    setTimeout(() => speak(), 100);
  }, [currentExercise, speak]);

  // Announce rest
  const announceRest = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timeStr = minutes > 0 
      ? `${minutes} minute${minutes > 1 ? 's' : ''} ${secs > 0 ? `and ${secs} seconds` : ''}` 
      : `${secs} seconds`;
    const message = `Good work! Rest for ${timeStr}.`;
    setAnnouncement(message);
    setTimeout(() => speak(), 100);
    startRestTimer(seconds);
  }, [speak, startRestTimer]);

  // Next set
  const nextSet = useCallback(() => {
    if (!currentExercise) return;
    
    if (currentSet < currentExercise.sets) {
      setCurrentSet(prev => prev + 1);
      announceSet(currentSet + 1);
    } else {
      // Move to next exercise
      if (currentExerciseIndex < exercises.length - 1) {
        setCurrentExerciseIndex(prev => prev + 1);
        setCurrentSet(1);
        announceExercise();
      } else {
        // Workout complete
        const message = "Workout complete! Great job today!";
        setAnnouncement(message);
        setTimeout(() => speak(), 100);
        setIsActive(false);
      }
    }
  }, [currentExercise, currentSet, currentExerciseIndex, exercises.length, announceSet, announceExercise, speak]);

  // Complete set (with rest)
  const completeSet = useCallback(() => {
    if (!currentExercise) return;
    
    const restSeconds = parseRestTime(currentExercise.restTime);
    announceRest(restSeconds);
  }, [currentExercise, announceRest]);

  // Skip rest
  const skipRest = useCallback(() => {
    clearRestTimer();
    setIsResting(false);
    setRestTimeRemaining(0);
    nextSet();
  }, [clearRestTimer, nextSet]);

  // Start workout
  const startWorkout = useCallback(() => {
    setIsActive(true);
    setCurrentExerciseIndex(0);
    setCurrentSet(1);
    announceExercise();
  }, [announceExercise]);

  // Pause/Resume workout
  const togglePause = useCallback(() => {
    if (isSpeaking) {
      pause();
    } else if (announcement) {
      resume();
    }
  }, [isSpeaking, announcement, pause, resume]);

  // Stop workout
  const stopWorkout = useCallback(() => {
    stop();
    clearRestTimer();
    setIsActive(false);
    setCurrentExerciseIndex(0);
    setCurrentSet(1);
    setIsResting(false);
    setRestTimeRemaining(0);
    setAnnouncement("");
  }, [stop, clearRestTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearRestTimer();
      stop();
    };
  }, [clearRestTimer, stop]);

  return {
    currentExercise,
    currentExerciseIndex,
    currentSet,
    isResting,
    restTimeRemaining,
    isActive,
    isSpeaking,
    isLoading,
    announcement,
    startWorkout,
    completeSet,
    skipRest,
    nextSet,
    togglePause,
    stopWorkout,
    announceExercise,
    announceSet,
  };
}
