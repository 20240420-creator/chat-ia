import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Nota: StrictMode removido intencionalmente para evitar doble llamada
// a useEffect en el saludo inicial del chat.
createRoot(document.getElementById('root')).render(
  <App />
)
