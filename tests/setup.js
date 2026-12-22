import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { resetToolStores } from '../src/core/toolData.js'
import { clearToast } from '../src/components/Toast.jsx'

// ما يوفره المتصفح الحقيقي ولا توفره بيئة الاختبار
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
Element.prototype.scrollTo = () => {}
Element.prototype.setPointerCapture = () => {}

beforeEach(() => {
  localStorage.clear()
  resetToolStores()
  clearToast()
  delete document.documentElement.dataset.theme
  delete document.documentElement.dataset.fontSize
})

afterEach(() => {
  cleanup()
  delete document.hidden
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
