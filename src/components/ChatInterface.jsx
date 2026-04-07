import React, { useRef, useEffect } from 'react';

export const ChatInterface = ({ history, isThinking }) => {
  const scrollRef = useRef(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isThinking]);

  return (
    <div className="chat-interface" ref={scrollRef}>
      {history.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: 'auto', marginBottom: 'auto' }}>
          Say something to start the conversation...
        </div>
      )}
      
      {history.map((msg, index) => (
        <div key={index} className={`message ${msg.role}`}>
          {msg.text}
        </div>
      ))}
      
      {isThinking && (
        <div className="message bot message-typing">
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
        </div>
      )}
    </div>
  );
};
