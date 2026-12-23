import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import LockGate from './components/LockGate.jsx'
import Splash from './components/Splash.jsx'
import { SettingsProvider, applyFontSize, applyTheme, loadSettings } from './core/settings.jsx'
import { LockProvider, loadLock } from './core/lock.jsx'
import { EnabledToolsProvider, loadEnabledTools } from './core/enabledTools.jsx'
import { registerOffline } from './core/offline.js'
import { leaveRemovedTools, moveOldPlaces } from './core/taskPlaces.js'
import './styles/fonts.css'
import './styles/theme.css'
import './styles/app.css'
import './styles/tools.css'

// يجعل حركة الضغط (:active) تعمل على متصفح iPhone
document.addEventListener('touchstart', () => {}, { passive: true })

// نقرأ المحفوظ قبل أول رسم حتى لا تومض الشاشة بحجم خط خطأ
async function start() {
  await moveOldPlaces()
  await leaveRemovedTools()
  const [settings, lock, enabledToolIds] = await Promise.all([
    loadSettings(),
    loadLock(),
    loadEnabledTools(),
  ])
  applyFontSize(settings.fontSize)
  applyTheme(settings.theme)
  createRoot(document.getElementById('root')).render(
    <StrictMode>
        <SettingsProvider initialSettings={settings}>
          <LockProvider initialLock={lock}>
            <EnabledToolsProvider initialIds={enabledToolIds}>
              <HashRouter>
                <LockGate>
                  <App />
                </LockGate>
              </HashRouter>
              <Splash />
            </EnabledToolsProvider>
          </LockProvider>
        </SettingsProvider>
    </StrictMode>,
  )
}

start()
registerOffline()
