import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ChatIA } from './pages/ChatIA';
import { AdminPanel } from './pages/AdminPanel';
import './index.css';
import './styles/chat.css';

function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<ChatIA />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;
