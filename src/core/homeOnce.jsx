import { createContext, useCallback, useContext, useLayoutEffect, useMemo } from 'react'

// المهمة التي في أكثر من أداة تظهر في الرئيسية مرة واحدة: في أول أداة تعرضها حسب ترتيب المستخدم.
// كل قسم يخبر الرئيسية بما عرضه فعلاً، فلا تضيع مهمة لم يتسع لها قسم سابق.
const HomeOnceContext = createContext(null)

//   order   ترتيب القسم في الرئيسية
//   shown   { [ترتيب القسم]: أرقام المهام التي عرضها }
//   onShow  (ترتيب القسم، أرقام ما عرضه، أرقام كل ما عنده حتى ما لم يتسع له)
export function HomeOnce({ order, shown, onShow, children }) {
  const report = useCallback((ids, all) => onShow(order, ids, all), [order, onShow])
  const value = useMemo(() => {
    const before = Object.entries(shown).filter(([at]) => Number(at) < order)
    return { taken: new Set(before.flatMap(([, ids]) => ids.split(' '))), report }
  }, [shown, order, report])
  return <HomeOnceContext.Provider value={value}>{children}</HomeOnceContext.Provider>
}

// في ملخص كل أداة مهام: ما لم يظهر في قسم سابق. و more كم بقي بعد العدد المعروض
export function useHomeOnce(items, limit = Infinity) {
  const scope = useContext(HomeOnceContext)
  const report = scope?.report
  const fresh = scope ? items.filter(({ id }) => !scope.taken.has(id)) : items
  const shown = fresh.slice(0, limit)
  const ids = shown.map(({ id }) => id).join(' ')
  const all = items.map(({ id }) => id).join(' ')
  useLayoutEffect(() => report?.(ids, all), [ids, all, report])
  useLayoutEffect(() => () => report?.('', ''), [report])
  return { shown, more: fresh.length - shown.length }
}
