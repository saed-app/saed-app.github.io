import { createContext, useContext } from 'react'

// منفصل عن enabledTools.jsx لأن ملفات الأدوات تستخدمه، وenabledTools.jsx يقرأ سجل الأدوات نفسها
export const EnabledToolsContext = createContext(null)

export function useEnabledTools() {
  return useContext(EnabledToolsContext)
}
