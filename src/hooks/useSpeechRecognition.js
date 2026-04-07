import { useState, useEffect, useRef, useCallback } from 'react';

export const useSpeechRecognition = (onResult) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const onResultRef = useRef(onResult);
  const isIntendedRef = useRef(false);

  // Keep callback reference updated without triggering re-renders
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      
      if (finalTranscript && onResultRef.current) {
        onResultRef.current(finalTranscript);
      }
    };

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      // Auto-restart if we didn't explicitly stop it
      if (isIntendedRef.current) {
        try {
          recognition.start();
        } catch (e) {
          console.error("Auto-restart failed", e);
        }
      }
    };

    recognition.onerror = (e) => {
       console.error("Speech recognition error", e.error);
       if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
         isIntendedRef.current = false;
       }
       setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      isIntendedRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = useCallback(() => {
    isIntendedRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
         // Might already be started
      }
    }
  }, []);

  const stopListening = useCallback(() => {
    isIntendedRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  return { isListening, startListening, stopListening };
};
