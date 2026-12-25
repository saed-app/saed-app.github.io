import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import TopBar from './components/TopBar.jsx'
import { EachProfile } from './components/Profiles.jsx'
import BottomBar from './components/BottomBar.jsx'
import AddLine, { useAddLabel } from './components/AddLine.jsx'
import SettingsScreen from './components/SettingsScreen.jsx'
import SideNav from './components/SideNav.jsx'
import PhoneAlerts from './components/PhoneAlerts.jsx'
import Reminders from './components/Reminders.jsx'
import ToastHost from './components/Toast.jsx'
import Tour from './components/Tour.jsx'
import { SidebarIcon } from './components/Icons.jsx'
import { useEnabledTools } from './core/enabledTools.jsx'
import { useSettings } from './core/settings.jsx'
import { useIsLaptop } from './core/viewport.js'
import DayStatsPage from './pages/DayStatsPage.jsx'
import HomePage from './pages/HomePage.jsx'
import StorePage from './pages/StorePage.jsx'
import StoreToolPage from './pages/StoreToolPage.jsx'
import ToolPage, { ToolSettingsPage, ToolStatsPage } from './pages/ToolPage.jsx'
import ToolsPage from './pages/ToolsPage.jsx'

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const { tourSeen, sidebarOpen, updateSettings } = useSettings()
  const { enabledTools } = useEnabledTools()
  // الشريط السفلي في الجوال والتابلت، وعلى اللابتوب عمود القائمة
  const isLaptop = useIsLaptop()
  const addLabel = useAddLabel()

  // الدليل التعريفي يظهر تلقائياً في أول مرة فقط، ويُفتح بعدها من الإعدادات
  const [tourOpen, setTourOpen] = useState(!tourSeen)

  const closeTour = useCallback(() => {
    setTourOpen(false)
    if (!tourSeen) updateSettings({ tourSeen: true })
  }, [tourSeen, updateSettings])

  // حالة الإعدادات وصفحتها الداخلية محفوظتان في سجل التنقل،
  // فزر الرجوع في الجوال يعمل مثل زر الرجوع داخل الإعدادات
  const settingsOpen = Boolean(location.state?.settingsOpen)
  const settingsPage = location.state?.settingsPage ?? null
  // عمود القائمة على اللابتوب: ظاهر تلقائياً، ويُحفظ اختيار إغلاقه
  const navOpen = sidebarOpen !== false
  const leaving = useRef(false)
  const settingsOpener = useRef(null)

  useEffect(() => {
    leaving.current = false
  }, [settingsOpen, settingsPage])

  // عند الخروج من الإعدادات نعيد التركيز إلى الزر الذي فتحها
  useEffect(() => {
    if (!settingsOpen) settingsOpener.current?.focus?.()
  }, [settingsOpen])

  const openSettings = useCallback(() => {
    if (settingsOpen && !settingsPage) return
    settingsOpener.current = document.activeElement
    navigate(location.pathname, { state: { settingsOpen: true } })
  }, [navigate, location.pathname, settingsOpen, settingsPage])

  const openSettingsPage = useCallback(
    (page) => {
      navigate(location.pathname, { state: { settingsOpen: true, settingsPage: page } })
    },
    [navigate, location.pathname],
  )

  // يمنع الرجوع خطوتين إذا ضغط المستخدم مرتين بسرعة
  const settingsBack = useCallback(() => {
    if (leaving.current) return
    leaving.current = true
    navigate(-1)
  }, [navigate])

  return (
    <div className="app">
      {isLaptop && navOpen && <SideNav settingsOpen={settingsOpen} onOpenSettings={openSettings} inert={tourOpen} />}
      <div className={`app-shell${addLabel ? ' has-add' : ''}`} hidden={settingsOpen} inert={settingsOpen || tourOpen}>
        {!isLaptop && <TopBar />}
        <main className="app-main">
          {/* المفتاح يبدأ كل صفحة من أعلاها */}
          <div className="route-view" key={location.pathname}>
            <Routes>
              <Route path="/" element={<HomePage onOpenSettings={openSettings} />} />
              <Route path="/tools" element={<ToolsPage />} />
              <Route path="/stats" element={<DayStatsPage />} />
              <Route path="/store" element={<StorePage />} />
              <Route path="/store/:toolId" element={<StoreToolPage />} />
              <Route path="/tool/:toolId" element={<ToolPage />} />
              <Route path="/tool/:toolId/settings" element={<ToolSettingsPage />} />
              <Route path="/tool/:toolId/stats" element={<ToolStatsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
        {/* الأداة التي لها خانة كتابة سريعة تضعها هنا بنفسها (QuickAdd docked) */}
        {addLabel ? <AddLine label={addLabel} /> : <div className="write-line" id="write-slot" />}
        {!isLaptop && <BottomBar />}
      </div>
      {settingsOpen && (
        <SettingsScreen
          page={settingsPage}
          onOpenPage={openSettingsPage}
          onBack={settingsBack}
          onOpenGuide={() => setTourOpen(true)}
          inert={tourOpen}
        />
      )}
      {isLaptop && (
        <button
          type="button"
          className="icon-button sidebar-toggle pressable"
          aria-label={navOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          aria-expanded={navOpen}
          onClick={() => updateSettings({ sidebarOpen: !navOpen })}
        >
          <SidebarIcon size={22} active={navOpen} />
        </button>
      )}
      {!tourOpen && <Reminders />}
      <PhoneAlerts />
      {enabledTools.map((tool) => tool.Background && <EachProfile key={tool.id} tool={tool}>{() => <tool.Background />}</EachProfile>)}
      <ToastHost />
      {tourOpen && <Tour onClose={closeTour} />}
    </div>
  )
}
