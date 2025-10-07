import { useState, useEffect, useCallback, useRef } from 'react';

type SpeechState = {
  currentId: string | null;
  isSpeaking: boolean;
  isPaused: boolean;
};

const speechState: SpeechState = {
  currentId: null,
  isSpeaking: false,
  isPaused: false,
};

let activeUtteranceId: string | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(listener => listener());
}

export function useSpeech(text: string) {
  const [, forceUpdate] = useState({});
  const instanceIdRef = useRef(Math.random().toString(36).substring(7));
  const isCurrentSpeaker = speechState.currentId === instanceIdRef.current;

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

    const utteranceId = Math.random().toString(36).substring(7);
    activeUtteranceId = utteranceId;

    speechState.currentId = instanceIdRef.current;
    speechState.isSpeaking = true;
    speechState.isPaused = false;
    notifyListeners();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options?.rate || 1.0;
    utterance.pitch = options?.pitch || 1.0;
    utterance.volume = options?.volume || 1.0;

    utterance.onend = () => {
      if (activeUtteranceId === utteranceId) {
        speechState.currentId = null;
        speechState.isSpeaking = false;
        speechState.isPaused = false;
        activeUtteranceId = null;
        notifyListeners();
      }
    };

    utterance.onerror = () => {
      if (activeUtteranceId === utteranceId) {
        speechState.currentId = null;
        speechState.isSpeaking = false;
        speechState.isPaused = false;
        activeUtteranceId = null;
        notifyListeners();
      }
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
    speechState.currentId = null;
    speechState.isSpeaking = false;
    speechState.isPaused = false;
    activeUtteranceId = null;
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
