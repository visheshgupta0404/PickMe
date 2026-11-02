import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { GameProvider } from './context/GameContext.jsx'
import './index.css'
import './ui.css'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary><ThemeProvider>
      <GameProvider>
        <App />
      </GameProvider>
    </ThemeProvider></ErrorBoundary>
  </React.StrictMode>,
)
