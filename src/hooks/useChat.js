import { useState, useCallback } from 'react';
import { getInitialGreeting, processMessage } from '../services/aiService';
import { useAppContext } from '../context/AppContext';

export const useChat = () => {
  const { currentUser, addRequest } = useAppContext();
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [context, setContext] = useState({ state: 'INIT' });
  const [showForm, setShowForm] = useState(false);

  const addMessage = useCallback((text, sender, options = null) => {
    setMessages(prev => [
      ...prev,
      { id: Date.now().toString(), text, sender, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), options }
    ]);
  }, []);

  const initChat = useCallback(async () => {
    setMessages([]);
    setShowForm(false);
    setIsTyping(true);
    const response = await getInitialGreeting(currentUser);
    setIsTyping(false);
    addMessage(response.text, 'ai', response.options);
    setContext({ state: 'AWAITING_INITIAL' });
  }, [currentUser, addMessage]);

  const sendMessage = async (text) => {
    // Add user message
    addMessage(text, 'user');
    
    // Remove previous options if they exist in the last message
    setMessages(prev => {
      const newMessages = [...prev];
      if (newMessages.length > 1 && newMessages[newMessages.length - 2].options) {
        newMessages[newMessages.length - 2].options = null;
      }
      return newMessages;
    });

    setIsTyping(true);
    
    // Process with AI
    const response = await processMessage(text, context);
    
    setIsTyping(false);
    
    if (response.contextUpdate) {
      setContext(prev => ({ ...prev, ...response.contextUpdate }));
    }
    
    if (response.text) {
      addMessage(response.text, 'ai', response.options);
    }
    
    if (response.showForm) {
      setShowForm(true);
    }
  };

  const submitForm = async (formData) => {
    const newReq = addRequest({
      ...formData,
      clientId: currentUser.id,
      clientName: currentUser.name,
    });
    
    setShowForm(false);
    
    addMessage(`¡Listo, ${currentUser.gender === 'M' ? 'don' : 'doña'} ${currentUser.name.split(' ')[0]}! ✅\nSu solicitud fue registrada correctamente.\n\nNúmero de solicitud:\n${newReq.id}\n\nEstado:\nPendiente\n\nUn miembro del equipo de SERTENA revisará su solicitud pronto.`, 'ai');
    
    setContext({ state: 'COMPLETED' });
  };

  return {
    messages,
    isTyping,
    showForm,
    initChat,
    sendMessage,
    submitForm,
    context
  };
};
