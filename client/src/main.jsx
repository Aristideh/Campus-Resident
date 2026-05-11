import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { HouseProvider } from './context/HouseContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HouseProvider>
        <App />
      </HouseProvider>
  </StrictMode>,
)
