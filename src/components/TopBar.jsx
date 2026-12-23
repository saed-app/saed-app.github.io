import { useLocation } from 'react-router-dom'
import { useGoBack } from '../core/navigation.js'
import BrandName from './BrandName.jsx'
import { BackIcon, GearIcon } from './Icons.jsx'

// أعلى الجوال والتابلت: اسم التطبيق في المنتصف، ويميناً إعدادات التطبيق في الرئيسية وزر الرجوع في بقية الصفحات
export default function TopBar({ onOpenSettings }) {
  const { pathname } = useLocation()
  const goBack = useGoBack()

  return (
    <header className="topbar">
      {pathname === '/' ? (
        <button type="button" className="icon-button pressable" aria-label="الإعدادات" onClick={onOpenSettings}>
          <GearIcon active />
        </button>
      ) : (
        <button type="button" className="icon-button pressable" aria-label="رجوع" onClick={goBack}>
          <BackIcon />
        </button>
      )}
      <BrandName />
      <span aria-hidden="true" />
    </header>
  )
}
