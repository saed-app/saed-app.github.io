import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, nextDays } from './logic.js'
import { Home, Page, Settings, Stats, todayCount, useHeadline } from './views.jsx'

function WaitingLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M7.2 3.2h9.6v3.1c0 2.6-2.8 3.7-2.8 5.7s2.8 3.1 2.8 5.7v3.1H7.2v-3.1c0-2.6 2.8-3.7 2.8-5.7S7.2 8.9 7.2 6.3z" />
      <path className="ink-line" d="M5.8 3.2h12.4M5.8 20.8h12.4" strokeWidth="2.6" />
      <path className="mark" d="M9.2 18.7c.2-1.6 1.6-2.3 2.8-3.4 1.2 1.1 2.6 1.8 2.8 3.4z" />
    </SolidSvg>
  )
}

export default {
  id: 'waiting',
  name: 'بانتظار الرد',
  description: 'ما طلبته من غيرك لا يضيع.',
  details: 'تكتب ماذا طلبت وممن، فنذكّرك بالمتابعة في وقتها، وترى منذ متى تنتظر.',
  settingsTitle: 'ضبط إعدادات متابعة الردود',
  statsTitle: 'تقرير وصول الردود',
  how: ['اكتب الطلب واسم الشخص', 'اختر يوم المتابعة', 'إذا وصل الرد فعلّم عليه'],
  color: '#8C5A2B',
  family: 'clay',
  Icon: WaitingLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  todayCount,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف طلباً',
  today: true,
  alerts,
  alertTimes,
  group: 'flow',
  order: 43,
}
