import { useCallback, useEffect, useRef, useState } from "react";

// Describes the state and controls returned by the useSpeechToText hook
export interface UseSpeechToTextReturn {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  error: string | null;
  start: () => void;
  stop: () => void;
}

const getSpeechRecognitionConstructor = (): SpeechRecognitionConstructor | undefined => {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
};

// Converts microphone speech into text using the browser's Web Speech API
export const useSpeechToText = (): UseSpeechToTextReturn => {
  const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
  const isSupported = Boolean(SpeechRecognitionCtor);

  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const stop = useCallback((): void => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  }, []);

  const start = useCallback((): void => {
    if (!SpeechRecognitionCtor) {
      return;
    }

    // Stop any previous session before starting a fresh one
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEvent): void => {
      let combined = "";
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
      }
      setTranscript(combined.trim());
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent): void => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Please allow the microphone, or type your answer.");
      } else if (event.error !== "aborted") {
        setError("Speech recognition could not capture audio. Please try again or type.");
      }
      setIsListening(false);
    };

    recognition.onend = (): void => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setError(null);
    setTranscript("");
    setIsListening(true);
    recognition.start();
  }, [SpeechRecognitionCtor]);

  useEffect(() => {
    // Release the microphone if the user leaves the interview page
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    error,
    start,
    stop,
  };
};
