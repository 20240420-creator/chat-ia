import React, { useEffect, useRef, useState } from 'react';
import { useChat } from '../hooks/useChat';
import { IncidentForm } from '../components/IncidentForm';
import { Send, Bot, CheckSquare, Square, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

// ─────────────────────────────────────────────────────────
// Componente de respuestas rápidas con selección múltiple
// ─────────────────────────────────────────────────────────
const QuickReplies = ({ options, onSend }) => {
  const [selected, setSelected] = useState([]);

  const toggle = (opt) => {
    setSelected(prev =>
      prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]
    );
  };

  const handleConfirm = () => {
    if (selected.length === 0) return;
    // Si seleccionó varias, las une con " / "
    onSend(selected.join(' / '));
  };

  return (
    <div className="quick-replies-wrapper">
      <p className="quick-replies-hint">
        <CheckSquare size={13} /> Puede seleccionar una o varias opciones
      </p>

      <div className="quick-replies">
        {options.map((opt, idx) => {
          const isSelected = selected.includes(opt);
          return (
            <button
              key={idx}
              type="button"
              className={`quick-reply-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => toggle(opt)}
            >
              <span className="qr-check-icon">
                {isSelected ? <Check size={13} /> : <Square size={13} />}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {selected.length > 0 && (
        <button className="qr-confirm-btn" type="button" onClick={handleConfirm}>
          ✅ Confirmar selección ({selected.length})
        </button>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────
// Vista principal del Chat
// ─────────────────────────────────────────────────────────
export const ChatIA = () => {
  const { messages, isTyping, showForm, initChat, sendMessage, submitForm, context } = useChat();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    initChat();
  }, [initChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, showForm]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText.trim());
    setInputText('');
  };

  const handleAttachment = () => {
    // Simular que adjunta una imagen
    alert('Simulación: Abriendo galería para adjuntar foto del problema...');
  };

  return (
    <div className="chat-container">
      {/* ── Header ── */}
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="avatar">
            <Bot size={24} color="white" />
          </div>
          <div className="chat-title">
            <h2>Asistente SERTENA</h2>
            <div className="chat-status">
              <span className="status-dot"></span>
              En línea
            </div>
          </div>
        </div>
        <Link to="/admin" style={{ color: 'white', fontSize: '0.8rem', textDecoration: 'none', opacity: 0.8 }}>
          Ir a Panel
        </Link>
      </div>

      {/* ── Mensajes ── */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-wrapper ${msg.sender}`}>
            <div className="message-bubble" style={{ whiteSpace: 'pre-line' }}>
              {msg.text}
            </div>
            <span className="message-time">{msg.time}</span>

            {/* Opciones de selección múltiple */}
            {msg.options && (
              <QuickReplies
                options={msg.options}
                onSend={(value) => sendMessage(value)}
              />
            )}
          </div>
        ))}

        {isTyping && (
          <div className="typing-indicator">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
          </div>
        )}

        {showForm && (
          <div style={{ marginTop: '1rem', marginBottom: '2rem' }}>
            <IncidentForm
              onSubmit={submitForm}
              onCancel={() => sendMessage('Cancelar solicitud')}
              initialService={context.service}
              initialProblem={context.problem}
            />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input libre (siempre visible si no hay formulario) ── */}
      {!showForm && (
        <form className="chat-input-area" onSubmit={handleSubmit}>
          <button type="button" className="attach-btn" onClick={handleAttachment} disabled={isTyping} title="Adjuntar foto">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
          </button>
          <input
            type="text"
            placeholder="Selecciona arriba, o escribe aquí tu mensaje..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isTyping}
          />
          <button type="submit" className="send-btn" disabled={!inputText.trim() || isTyping}>
            <Send size={20} />
          </button>
        </form>
      )}
    </div>
  );
};
