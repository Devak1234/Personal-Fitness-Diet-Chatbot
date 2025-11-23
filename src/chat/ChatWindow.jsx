import { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import '../styles/ChatWindow.css';

function ChatWindow({ messages, onSendMessage, isLoading }) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText.trim());
      setInputText('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="chat-window">
      <div className="messages-container">
        {messages.map(message => (
          <MessageBubble
            key={message.id}
            sender={message.sender}
            text={message.text}
            timestamp={message.timestamp}
          />
        ))}
        {isLoading && (
          <div className="loading-indicator">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            Bot is typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="input-container">
        <button onClick={() => alert('Voice input coming soon!')} className="voice-button">🎤</button>
        <button onClick={() => alert('Image upload coming soon!')} className="image-button">📷</button>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          className="message-input"
        />
        <button onClick={handleSend} className="send-button">Send</button>
        <button onClick={() => alert('TTS coming soon!')} className="tts-button">🔊</button>
      </div>
    </div>
  );
}

export default ChatWindow;