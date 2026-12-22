import { showToast } from '../components/Toast.jsx'
import { newId, patchItem, useToolData } from './toolData.js'

// أدوات فيها قائمة، ولكل عنصر صفحة تُحفظ وأنت تكتب، مثل الاجتماعات والقرارات.
// رقم المفتوح محفوظ مع البيانات، فإذا أُعيد تحميل التطبيق تعود إلى ما كنت تكتبه
export function useRecords(DATA, isWritten = (item) => Boolean(item.title.trim())) {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  const current = data.items.find((item) => item.id === data.openId)

  return {
    data,
    update,
    ready,
    current,
    items: data.items.filter((item) => isWritten(item) || item.id === data.openId),
    create(fields) {
      const item = { id: newId(), createdAt: Date.now(), title: '', ...fields }
      update((state) => ({ items: [item, ...state.items.filter(isWritten)], openId: item.id }))
    },
    open: (id) => update({ openId: id }),
    // ما لم يُكتب فيه شيء لا يبقى
    close: () => update((state) => ({ items: state.items.filter(isWritten), openId: null })),
    change: (patch) =>
      update((state) => ({ items: patchItem(state.items, state.openId, typeof patch === 'function' ? patch(state.items.find((item) => item.id === state.openId)) : patch) })),
    remove(message, onUndo) {
      const removed = current
      update((state) => ({ items: state.items.filter((item) => item.id !== removed.id), openId: null }))
      if (isWritten(removed)) {
        showToast(message, () => {
          update((state) => ({ items: [removed, ...state.items] }))
          onUndo?.()
        })
      }
    },
  }
}
