import { useLocation } from 'react-router-dom'
import { useGoBack } from '../core/navigation.js'
import BrandName from './BrandName.jsx'
import { BackIcon } from './Icons.jsx'

// أعلى الجوال والتابلت: اسم التطبيق في المنتصف، وزر الرجوع يميناً في كل الصفحات عدا الرئيسية
export default function TopBar() {
  const { pathname } = useLocation()
  const goBack = useGoBack()

  return (
    <header className="topbar">
      {pathname === '/' ? (
        <span aria-hidden="true" />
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
