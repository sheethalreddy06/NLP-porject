import React, { useState } from 'react';

export const Controls = ({ 
  isListening, 
  isSpeaking, 
  onStartListening, 
  onStopListening, 
  onStopSpeaking,
  onSendText,
  voices,
  selectedVoice,
  setSelectedVoice
}) => {
  const [textInput, setTextInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (textInput.trim() && !isSpeaking) {
      onSendText(textInput.trim());
      setTextInput('');
    }
  };

  return (
    <div className="controls-container">
      <form className="input-row" onSubmit={handleSubmit}>
        <input 
          type="text" 
          className="text-input" 
          placeholder="Type a message or use voice..."
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          disabled={isListening || isSpeaking}
        />
        
        {isSpeaking ? (
          <button type="button" className="btn-stop" onClick={onStopSpeaking} title="Stop Speaking">
            ■
          </button>
        ) : (
          <button type="submit" className="btn-send" disabled={!textInput.trim() || isListening} title="Send Text">
            ➔
          </button>
        )}
        
        <div className="mic-wrapper" data-listening={isListening}>
          <div className="mic-ripple"></div>
          <button 
            type="button" 
            className="btn-mic" 
            onClick={() => isListening ? onStopListening() : onStartListening()}
            title={isListening ? "Click to Stop Listening" : "Click to Speak"}
            disabled={isSpeaking}
          >
            🎤
          </button>
        </div>
      </form>
      
      {voices.length > 0 && (
        <div className="voice-settings">
          <select 
            className="voice-select"
            value={selectedVoice ? selectedVoice.name : ''}
            onChange={(e) => {
              const voice = voices.find(v => v.name === e.target.value);
              setSelectedVoice(voice);
            }}
          >
            {voices.map(voice => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
