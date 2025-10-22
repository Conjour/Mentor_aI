import { useState, useEffect, useCallback, useRef } from 'react';

interface VoiceActivationOptions {
  wakeWord?: string;
  onActivated?: () => void;
  onCommand?: (command: string) => void;
  autoListen?: boolean;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function useVoiceActivation({
  wakeWord = 'mentor',
  onActivated,
  onCommand,
  autoListen = false
}: VoiceActivationOptions = {}) {
  const [isActive, setIsActive] = useState(false);
  const [isListeningForWakeWord, setIsListeningForWakeWord] = useState(false);
  const [isListeningForCommand, setIsListeningForCommand] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  
  const wakeWordRecognitionRef = useRef<any>(null);
  const commandRecognitionRef = useRef<any>(null);
  const commandTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isListeningForWakeWordRef = useRef(false);
  const autoListenRef = useRef(autoListen);

  useEffect(() => {
    autoListenRef.current = autoListen;
  }, [autoListen]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);

    if (!SpeechRecognition) return;

    wakeWordRecognitionRef.current = new SpeechRecognition();
    wakeWordRecognitionRef.current.continuous = true;
    wakeWordRecognitionRef.current.interimResults = false;
    wakeWordRecognitionRef.current.lang = 'en-US';

    wakeWordRecognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
      
      if (transcript.includes(wakeWord.toLowerCase())) {
        setIsActive(true);
        onActivated?.();
        
        if (wakeWordRecognitionRef.current) {
          try {
            wakeWordRecognitionRef.current.stop();
          } catch (e) {
            console.error('Error stopping wake word recognition:', e);
          }
        }
        isListeningForWakeWordRef.current = false;
        setIsListeningForWakeWord(false);
        
        startCommandListening();
      }
    };

    wakeWordRecognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Wake word recognition error:', event.error);
      if (event.error === 'no-speech' && isListeningForWakeWordRef.current) {
        try {
          wakeWordRecognitionRef.current?.start();
        } catch (e) {
          console.error('Error restarting wake word recognition:', e);
        }
      }
    };

    wakeWordRecognitionRef.current.onend = () => {
      if (isListeningForWakeWordRef.current && autoListenRef.current) {
        try {
          wakeWordRecognitionRef.current?.start();
        } catch (e) {
          console.error('Error restarting wake word recognition:', e);
        }
      }
    };

    commandRecognitionRef.current = new SpeechRecognition();
    commandRecognitionRef.current.continuous = false;
    commandRecognitionRef.current.interimResults = false;
    commandRecognitionRef.current.lang = 'en-US';

    commandRecognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
      const command = event.results[event.results.length - 1][0].transcript.trim();
      setLastCommand(command);
      onCommand?.(command);
      
      setIsActive(false);
      setIsListeningForCommand(false);
      
      if (autoListenRef.current) {
        setTimeout(() => {
          startWakeWordListening();
        }, 500);
      }
    };

    commandRecognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Command recognition error:', event.error);
      setIsActive(false);
      setIsListeningForCommand(false);
      
      if (autoListenRef.current) {
        setTimeout(() => {
          startWakeWordListening();
        }, 500);
      }
    };

    commandRecognitionRef.current.onend = () => {
      setIsListeningForCommand(false);
      setIsActive(false);
      
      if (autoListenRef.current) {
        setTimeout(() => {
          startWakeWordListening();
        }, 500);
      }
    };

    return () => {
      if (wakeWordRecognitionRef.current) {
        try {
          wakeWordRecognitionRef.current.stop();
        } catch (e) {
          console.error('Error stopping wake word recognition:', e);
        }
      }
      if (commandRecognitionRef.current) {
        try {
          commandRecognitionRef.current.stop();
        } catch (e) {
          console.error('Error stopping command recognition:', e);
        }
      }
      if (commandTimeoutRef.current) {
        clearTimeout(commandTimeoutRef.current);
      }
    };
  }, [wakeWord, onActivated, onCommand]);

  const startWakeWordListening = useCallback(() => {
    if (!isSupported || !wakeWordRecognitionRef.current) return;
    
    try {
      if (commandRecognitionRef.current) {
        commandRecognitionRef.current.stop();
      }
      setIsListeningForCommand(false);
      setIsActive(false);
      
      wakeWordRecognitionRef.current.start();
      isListeningForWakeWordRef.current = true;
      setIsListeningForWakeWord(true);
    } catch (error) {
      console.error('Error starting wake word listening:', error);
    }
  }, [isSupported]);

  const startCommandListening = useCallback(() => {
    if (!isSupported || !commandRecognitionRef.current) return;
    
    try {
      commandRecognitionRef.current.start();
      setIsListeningForCommand(true);
      
      if (commandTimeoutRef.current) {
        clearTimeout(commandTimeoutRef.current);
      }
      
      commandTimeoutRef.current = setTimeout(() => {
        if (commandRecognitionRef.current) {
          try {
            commandRecognitionRef.current.stop();
          } catch (e) {
            console.error('Error stopping command recognition:', e);
          }
        }
        setIsListeningForCommand(false);
        setIsActive(false);
        
        if (autoListenRef.current) {
          setTimeout(() => {
            startWakeWordListening();
          }, 500);
        }
      }, 10000);
    } catch (error) {
      console.error('Error starting command listening:', error);
      setIsListeningForCommand(false);
      setIsActive(false);
    }
  }, [isSupported, startWakeWordListening]);

  const stopListening = useCallback(() => {
    if (wakeWordRecognitionRef.current) {
      try {
        wakeWordRecognitionRef.current.stop();
      } catch (e) {
        console.error('Error stopping wake word recognition:', e);
      }
    }
    if (commandRecognitionRef.current) {
      try {
        commandRecognitionRef.current.stop();
      } catch (e) {
        console.error('Error stopping command recognition:', e);
      }
    }
    if (commandTimeoutRef.current) {
      clearTimeout(commandTimeoutRef.current);
    }
    
    isListeningForWakeWordRef.current = false;
    setIsListeningForWakeWord(false);
    setIsListeningForCommand(false);
    setIsActive(false);
  }, []);

  const manualActivate = useCallback(() => {
    if (!isSupported) return;
    
    setIsActive(true);
    onActivated?.();
    startCommandListening();
  }, [isSupported, onActivated, startCommandListening]);

  return {
    isActive,
    isListeningForWakeWord,
    isListeningForCommand,
    lastCommand,
    isSupported,
    startWakeWordListening,
    stopListening,
    manualActivate,
  };
}
