import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { RouterProvider } from './router/Router'
import { I18nProvider } from './i18n/I18nProvider'
import { AuthProvider } from './context/AuthContext'
import { AppDataProvider, FxProvider, ToastProvider } from './context/AppDataContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider>
      <I18nProvider>
        <AuthProvider>
          <FxProvider>
            <AppDataProvider>
              <ToastProvider>
                <App />
              </ToastProvider>
            </AppDataProvider>
          </FxProvider>
        </AuthProvider>
      </I18nProvider>
    </RouterProvider>
  </StrictMode>,
)

// Manual PWA: register the service worker in production builds only
if ('serviceWorker' in navigator && import.meta.env && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* offline shell is optional */ })
  })
}
