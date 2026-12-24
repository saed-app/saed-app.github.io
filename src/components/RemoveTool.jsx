import { useEnabledTools } from '../core/enabledTools.jsx'
import { showToast } from './Toast.jsx'

// إزالة أداة من أي مكان. بياناتها تبقى، و«تراجع» يعيدها إلى مكانها
export function useRemoveTool() {
  const { enabledTools, removeTool, restoreTool } = useEnabledTools()
  return (tool) => {
    const index = enabledTools.findIndex((item) => item.id === tool.id)
    removeTool(tool.id)
    showToast(`تمت إزالة «${tool.name}»، وبياناتها محفوظة.`, () => restoreTool(tool.id, index))
  }
}

// آخر صفحة «ضبط» في كل أداة
export function RemoveToolButton({ tool }) {
  const remove = useRemoveTool()
  return (
    <button type="button" className="store-action is-remove remove-tool pressable" onClick={() => remove(tool)}>
      إزالة الأداة
    </button>
  )
}
