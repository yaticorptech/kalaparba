import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import PolicyPage from './PolicyPage.jsx'
import { LangProvider } from '../lib/lang'
import '../index.css'
import '../paint-shapes.css'

// Each policy has its own address (terms.html, refund.html, ...); the file says which one it is.
const page = document.documentElement.dataset.page

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangProvider>
      <PolicyPage page={page} />
    </LangProvider>
  </StrictMode>,
)
