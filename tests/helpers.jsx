import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import App from '../src/App.jsx'
import LockGate from '../src/components/LockGate.jsx'
import { EnabledToolsProvider, loadEnabledTools } from '../src/core/enabledTools.jsx'
import { LockProvider, loadLock } from '../src/core/lock.jsx'
import { SettingsProvider, applyFontSize, applyTheme, loadSettings } from '../src/core/settings.jsx'

export function readSaved(key) {
  const raw = localStorage.getItem(`saed:${key}`)
  return raw === null ? null : JSON.parse(raw)
}

export function save(key, value) {
  localStorage.setItem(`saed:${key}`, JSON.stringify(value))
}

function CurrentPath() {
  return <span data-testid="path">{useLocation().pathname}</span>
}

export function currentPath() {
  return screen.getByTestId('path').textContent
}

// يقرأ المحفوظ ثم يرسم التطبيق بالترتيب نفسه الموجود في main.jsx.
// أي استدعاء جديد يشبه إعادة فتح التطبيق بما حُفظ في المرة السابقة.
export async function renderApp({ route = '/', tools, settings, ui } = {}) {
  save('settings', { tourSeen: true, ...readSaved('settings'), ...settings })
  if (tools) save('enabledTools', tools)

  const [loadedSettings, lock, enabledIds] = await Promise.all([
    loadSettings(),
    loadLock(),
    loadEnabledTools(),
  ])
  applyFontSize(loadedSettings.fontSize)
  applyTheme(loadedSettings.theme)

  return render(
      <SettingsProvider initialSettings={loadedSettings}>
        <LockProvider initialLock={lock}>
          <EnabledToolsProvider initialIds={enabledIds}>
            <MemoryRouter initialEntries={[route]}>
              <LockGate>{ui ?? <App />}</LockGate>
              <CurrentPath />
            </MemoryRouter>
          </EnabledToolsProvider>
        </LockProvider>
      </SettingsProvider>,
  )
}

export function clickButton(name) {
  fireEvent.click(screen.getByRole('button', { name }))
}

export function enterPin(pin) {
  for (const digit of pin) clickButton(digit)
}
