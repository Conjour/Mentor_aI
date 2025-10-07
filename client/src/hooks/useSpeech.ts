import { useState, useEffect, useCallback, useRef } from 'react';

type SpeechState = {
  currentText: string | null;
  isSpeaking: boolean;
  isPaused: boolean;
};

const speechState: SpeechState = {
  currentText: null,
  isSpeaking: false,
  isPaused: false,
};

const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(listener => listener());
}

export function useSpeech(text: string) {
  const [, forceUpdate] = useState({});
  const isCurrentSpeaker = speechState.currentText === text;

  useEffect(() => {
    const listener = () => forceUpdate({});
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const isSupported = 'speechSynthesis' in window;

  const speak = useCallback((options?: { rate?: number; pitch?: number; volume?: number }) => {
    if (!isSupported) return;

    const synth = window.speechSynthesis;
    synth.cancel();

    speechState.currentText = text;
    speechState.isSpeaking = true;
    speechState.isPaused = false;
    notifyListeners();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options?.rate || 1.0;
    utterance.pitch = options?.pitch || 1.0;
    utterance.volume = options?.volume || 1.0;

    utterance.onend = () => {
      speechState.currentText = null;
      speechState.isSpeaking = false;
      speechState.isPaused = false;
      notifyListeners();
    };

    utterance.onerror = () => {
      speechState.currentText = null;
      speechState.isSpeaking = false;
      speechState.isPaused = false;
      notifyListeners();
    };

    synth.speak(utterance);
  }, [text, isSupported]);

  const pause = useCallback(() => {
    if (!isSupported || !isCurrentSpeaker) return;
    window.speechSynthesis.pause();
    speechState.isPaused = true;
    notifyListeners();
  }, [isSupported, isCurrentSpeaker]);

  const resume = useCallback(() => {
    if (!isSupported || !isCurrentSpeaker) return;
    window.speechSynthesis.resume();
    speechState.isPaused = false;
    notifyListeners();
  }, [isSupported, isCurrentSpeaker]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    speechState.currentText = null;
    speechState.isSpeaking = false;
    speechState.isPaused = false;
    notifyListeners();
  }, [isSupported]);

  return {
    speak,
    pause,
    resume,
    stop,
    isSpeaking: isCurrentSpeaker && speechState.isSpeaking,
    isPaused: isCurrentSpeaker && speechState.isPaused,
    isSupported,
  };
}
