import { useLocation, useNavigate } from 'react-router-dom'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { useActiveTool } from '../core/navigation.js'
import { getTool } from '../tools/registry.js'
import { PlusIcon } from './Icons.jsx'

// سطر الكتابة القريب من الإبهام: يبدأ عنصراً جديداً في الأداة المفتوحة، وفي الرئيسية يكتب مهمة.
// الأداة تعرّف كلمته في addLabel، ومن دونها لا يظهر
export function useAddLabel() {
  const { pathname } = useLocation()
  const { isEnabled } = useEnabledTools()
  const active = useActiveTool()
  const tool = pathname === '/' && isEnabled('tasks') ? getTool('tasks') : active
  return tool && (pathname === '/' || pathname === `/tool/${tool.id}`) ? tool.addLabel : undefined
}

export default function AddLine({ label }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <div className="write-line">
      <button type="button" onClick={() => navigate(pathname, { replace: true, state: { toolAdd: Date.now() } })}>
        {label}
        <PlusIcon size={24} />
      </button>
    </div>
  )
}
