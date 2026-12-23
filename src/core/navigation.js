import { useLocation, useMatch, useNavigate } from 'react-router-dom'
import { getTool } from '../tools/registry.js'
import { useEnabledTools } from './enabledToolsContext.js'

// الأداة المفتوحة الآن، أو null في بقية الصفحات
export function useActiveTool() {
  const { isEnabled } = useEnabledTools()
  const toolId = useMatch('/tool/:toolId/*')?.params.toolId
  return toolId && isEnabled(toolId) ? getTool(toolId) : null
}

export function useGoBack() {
  const navigate = useNavigate()
  const location = useLocation()
  // إذا فُتحت الصفحة مباشرة ولا يوجد ما نرجع إليه نذهب إلى الرئيسية
  return () => (location.key === 'default' ? navigate('/', { replace: true }) : navigate(-1))
}

// ضبط الأداة وتقريرها: الضغط مرة أخرى يعيد إلى الأداة نفسها
export function useToolPages(tool) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const home = tool && `/tool/${tool.id}`
  return {
    current: tool && pathname !== home ? pathname.slice(home.length + 1) : null,
    open(page) {
      const target = `${home}/${page}`
      if (pathname === target) navigate(home, { replace: true })
      else navigate(target, { replace: pathname !== home })
    },
  }
}
