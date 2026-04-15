import React, { useState } from 'react';
import axios from 'axios';
import { FaRobot, FaTimes, FaPaperPlane } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([{ sender: 'bot', text: "Hello! I am Sahayak Assistant. How can I help you today?" }]);
  const [loading, setLoading] = useState(false);
  const { preferredLang } = useAuth();
  const { t } = useTranslation();

  const handleSend = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMessage = { sender: 'user', text: query };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setLoading(true);

    try {
      const res = await axios.post('/api/chatbot/ask', {
        question: userMessage.text,
        language: preferredLang,
      });

      setMessages(prev => [...prev, { sender: 'bot', text: res.data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: "Sorry, I am having trouble connecting to my service right now." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-widget">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chatbot-toggle"
        >
          <FaRobot size={28} />
        </button>
      )}

      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaRobot size={20} />
              <span>Sahayak Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', color: 'white', border: 'none', cursor: 'pointer' }}>
              <FaTimes size={18} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="chat-bubble bot" style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '1rem' }}>
                <span style={{ width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%', animation: 'float 1s infinite alternate' }}></span>
                <span style={{ width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%', animation: 'float 1s infinite alternate', animationDelay: '0.2s' }}></span>
                <span style={{ width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%', animation: 'float 1s infinite alternate', animationDelay: '0.4s' }}></span>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="chatbot-input">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question..."
              className="form-input"
              style={{ borderRadius: '9999px', flex: 1 }}
            />
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ borderRadius: '50%', width: '45px', height: '45px', padding: 0 }}
            >
              <FaPaperPlane size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
