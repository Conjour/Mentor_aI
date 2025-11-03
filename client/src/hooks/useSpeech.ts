import { useState, useEffect, useCallback, useRef } from 'react';
import { apiRequest } from '@/lib/queryClient';

type SpeechState = {
  currentId: string | null;
  isSpeaking: boolean;
  isPaused: boolean;
  isLoading: boolean;
};

const speechState: SpeechState = {
  currentId: null,
  isSpeaking: false,
  isPaused: false,
  isLoading: false,
};

let activeAudioId: string | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(listener => listener());
}

export function useSpeech(text: string) {
  const [, forceUpdate] = useState({});
  const instanceIdRef = useRef(Math.random().toString(36).substring(7));
  const isCurrentSpeaker = speechState.currentId === instanceIdRef.current;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const listener = () => forceUpdate({});
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      // Cleanup audio on unmount
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, []);

  // Always supported since we're using OpenAI TTS
  const isSupported = true;

  const speak = useCallback(async () => {
    if (!isSupported) return;

    try {
      // Get selected voice from localStorage or default to nova
      const savedVoice = localStorage.getItem('tts-voice') || 'nova';

      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }

      const audioId = Math.random().toString(36).substring(7);
      activeAudioId = audioId;

      speechState.currentId = instanceIdRef.current;
      speechState.isLoading = true;
      speechState.isSpeaking = false;
      speechState.isPaused = false;
      notifyListeners();

      // Call OpenAI TTS API
      const response = await apiRequest('POST', '/api/text-to-speech', { text, voice: savedVoice });

      if (!response.ok) {
        throw new Error('Failed to generate speech');
      }

      const data = await response.json();
      
      if (activeAudioId !== audioId) {
        // Another audio started playing while we were loading
        return;
      }

      // Convert base64 to blob URL
      const audioBlob = base64ToBlob(data.audio, 'audio/mpeg');
      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;

      // Create and play audio
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        if (activeAudioId === audioId) {
          speechState.currentId = null;
          speechState.isSpeaking = false;
          speechState.isPaused = false;
          speechState.isLoading = false;
          activeAudioId = null;
          notifyListeners();
        }
      };

      audio.onerror = () => {
        if (activeAudioId === audioId) {
          speechState.currentId = null;
          speechState.isSpeaking = false;
          speechState.isPaused = false;
          speechState.isLoading = false;
          activeAudioId = null;
          notifyListeners();
        }
      };

      audio.onplay = () => {
        speechState.isLoading = false;
        speechState.isSpeaking = true;
        speechState.isPaused = false;
        notifyListeners();
      };

      await audio.play();
      
    } catch (error) {
      console.error('TTS error:', error);
      speechState.currentId = null;
      speechState.isSpeaking = false;
      speechState.isPaused = false;
      speechState.isLoading = false;
      activeAudioId = null;
      notifyListeners();
    }
  }, [text, isSupported]);

  const pause = useCallback(() => {
    if (!isSupported || !isCurrentSpeaker || !audioRef.current) return;
    audioRef.current.pause();
    speechState.isPaused = true;
    notifyListeners();
  }, [isSupported, isCurrentSpeaker]);

  const resume = useCallback(() => {
    if (!isSupported || !isCurrentSpeaker || !audioRef.current) return;
    audioRef.current.play();
    speechState.isPaused = false;
    notifyListeners();
  }, [isSupported, isCurrentSpeaker]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    speechState.currentId = null;
    speechState.isSpeaking = false;
    speechState.isPaused = false;
    speechState.isLoading = false;
    activeAudioId = null;
    notifyListeners();
  }, [isSupported]);

  return {
    speak,
    pause,
    resume,
    stop,
    isSpeaking: isCurrentSpeaker && speechState.isSpeaking,
    isPaused: isCurrentSpeaker && speechState.isPaused,
    isLoading: isCurrentSpeaker && speechState.isLoading,
    isSupported,
  };
}

// Helper function to convert base64 to Blob
function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}
