import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { EvidenceProvider } from './context/EvidenceProvider.jsx'
import { ThemeProvider } from './context/ThemeProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <EvidenceProvider>
          <App />
        </EvidenceProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
