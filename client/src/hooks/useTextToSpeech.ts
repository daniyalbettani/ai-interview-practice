import { useCallback, useEffect, useState } from "react";

// Describes the voice playback controls returned by the useTextToSpeech hook
export interface UseTextToSpeechReturn {
  speak: (text: string) => void;
  stop: () => void;
  isMuted: boolean;
  toggleMute: () => void;
}

const isSpeechSynthesisSupported = (): boolean => {
  return typeof window !== "undefined" && "speechSynthesis" in window;
};

// Reads interview questions aloud using the browser's speechSynthesis API
export const useTextToSpeech = (): UseTextToSpeechReturn => {
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const stop = useCallback((): void => {
    if (!isSpeechSynthesisSupported()) {
      return;
    }
    window.speechSynthesis.cancel();
  }, []);

  const speak = useCallback(
    (text: string): void => {
      if (!isSpeechSynthesisSupported() || isMuted || text.trim().length === 0) {
        return;
      }

      // Cancel any previous utterance so two questions never talk over each other
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
    },
    [isMuted]
  );

  const toggleMute = useCallback((): void => {
    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (nextMuted && isSpeechSynthesisSupported()) {
        // Stop speaking right away when the user mutes audio
        window.speechSynthesis.cancel();
      }
      return nextMuted;
    });
  }, []);

  useEffect(() => {
    // Stop speaking if the user navigates away from the interview page
    return () => {
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    speak,
    stop,
    isMuted,
    toggleMute,
  };
};
