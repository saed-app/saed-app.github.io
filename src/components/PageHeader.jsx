import { useGoBack } from '../core/navigation.js'
import { useIsLaptop } from '../core/viewport.js'
import { BackIcon } from './Icons.jsx'
import ToolTile from './ToolTile.jsx'

// كتلة العنوان أعلى كل صفحة. مع tool تظهر أيقونة الأداة بجانب اسمها، وaction أزرار في نهاية السطر،
// وما بداخلها يظهر تحت العنوان، مثل أهم معلومة في الأداة (Headline.jsx).
// زر الرجوع في أعلى الجوال (TopBar)، وعلى اللابتوب يظهر هنا في الصفحات الداخلية فقط (inner)
export default function PageHeader({ title, tool, action, inner = false, children }) {
  const isLaptop = useIsLaptop()
  const goBack = useGoBack()

  return (
    <div className="page-header">
      <div className="page-header-row">
        {isLaptop && inner && (
          <button type="button" className="icon-button pressable" aria-label="رجوع" onClick={goBack}>
            <BackIcon />
          </button>
        )}
        {tool && <ToolTile tool={tool} />}
        <h1>{title}</h1>
        {action}
      </div>
      {children}
    </div>
  )
}
