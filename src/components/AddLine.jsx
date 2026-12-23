import { useLocation, useNavigate } from 'react-router-dom'
import { useActiveTool } from '../core/navigation.js'
import { PlusIcon } from './Icons.jsx'

// سطر الكتابة القريب من الإبهام: يبدأ عنصراً جديداً في الأداة المفتوحة، ولا يظهر في الرئيسية.
// الأداة تعرّف كلمته في addLabel، ومن دونها لا يظهر
export function useAddLabel() {
  const { pathname } = useLocation()
  const tool = useActiveTool()
  return tool && pathname === `/tool/${tool.id}` ? tool.addLabel : undefined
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
