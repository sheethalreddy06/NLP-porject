import React, { useState, useRef, useCallback } from 'react'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis'
import { chatWithGemini } from './services/geminiService'
import { ChatInterface } from './components/ChatInterface'
import { Controls } from './components/Controls'

function App() {
  const [history, setHistory] = useState([])
  const [isThinking, setIsThinking] = useState(false)
  // Use a ref to always have latest history in callbacks without stale closures
  const historyRef = useRef([])

  const { isSpeaking, speak, stop: stopSpeaking, voices, selectedVoice, setSelectedVoice } = useSpeechSynthesis()

  const processUserInput = useCallback(async (text) => {
    if (!text.trim()) return;

    // Use ref to get latest history (avoids stale closure)
    const currentHistory = [...historyRef.current, { role: 'user', text }];
    historyRef.current = currentHistory;
    setHistory(currentHistory);
    setIsThinking(true);

    try {
      // Build Gemini history from all previous messages except the one we just added
      const gptHistory = historyRef.current
        .slice(0, -1)
        .map(h => ({ role: h.role, text: h.text }));

      const responseText = await chatWithGemini(text, gptHistory);

      const updatedHistory = [...historyRef.current, { role: 'bot', text: responseText }];
      historyRef.current = updatedHistory;
      setHistory(updatedHistory);
      setIsThinking(false);

      // Auto-speak the response
      speak(responseText);

    } catch (err) {
      console.error(err);
      const errHistory = [...historyRef.current, { role: 'bot', text: 'Error: Could not connect to Gemini.' }];
      historyRef.current = errHistory;
      setHistory(errHistory);
      setIsThinking(false);
    }
  }, [speak])

  // Stable voice input handler — uses processUserInput which is already stable via useCallback
  const handleVoiceInput = useCallback((transcript) => {
    if (!transcript.trim()) return;
    processUserInput(transcript);
  }, [processUserInput])

  const { isListening, startListening, stopListening } = useSpeechRecognition(handleVoiceInput)

  // When starting mic while speaking, stop speech first then listen
  const handleStartListening = useCallback(() => {
    if (isSpeaking) stopSpeaking();
    startListening();
  }, [isSpeaking, stopSpeaking, startListening])

  // Determine current status
  let status = "idle";
  if (isListening) status = "listening";
  else if (isThinking) status = "thinking";
  else if (isSpeaking) status = "speaking";

  return (
    <>
      <div className="background-glow"></div>
      <div className="app-container">
        <div className="app-header">
          <div className="app-title">✨ Voice Assistant</div>
          <div className="status-indicator" data-status={status}>
            <div className="dot"></div>
            {status === "idle" ? "Ready" :
             status === "listening" ? "Listening..." :
             status === "thinking" ? "Thinking..." : "Speaking..."}
          </div>
        </div>

        <ChatInterface history={history} isThinking={isThinking} />

        <Controls
          isListening={isListening}
          isSpeaking={isSpeaking}
          onStartListening={handleStartListening}
          onStopListening={stopListening}
          onStopSpeaking={stopSpeaking}
          onSendText={processUserInput}
          voices={voices}
          selectedVoice={selectedVoice}
          setSelectedVoice={setSelectedVoice}
        />
      </div>
    </>
  )
}

export default App
