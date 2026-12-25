import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, forProject, nextDays } from './logic.js'
import { Home, Page, Settings, Stats, todayCount, useHeadline } from './views.jsx'

function RenewalsLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="2.4" y="3.4" width="19.2" height="14" rx="2.6" />
      <path className="cut-line" d="M6.2 7.8h9M6.2 11.6h4.6" strokeWidth="1.7" />
      <path className="mark" d="M13.9 16.4h5.2v5.9l-2.6-1.7-2.6 1.7z" />
      <circle className="mark halo" cx="16.5" cy="14.2" r="3.9" strokeWidth="1.4" />
    </SolidSvg>
  )
}

export default {
  id: 'renewals',
  name: 'التجديدات',
  description: 'رخصك وعقودك قبل أن تنتهي.',
  details: 'السجل التجاري والرخص والإقامات والعقود والاشتراكات في مكان واحد، ونذكّرك قبل انتهائها بوقت كافٍ.',
  settingsTitle: 'ضبط إعدادات التجديدات',
  statsTitle: 'تقرير التجديدات وتكلفتها',
  how: ['اكتب الاسم وتاريخ الانتهاء', 'اختر كم يوماً قبله نذكّرك', 'إذا جددته فاضغط «جددته»، ويُحسب الموعد القادم وحده'],
  color: '#3F6470',
  family: 'indigo',
  Icon: RenewalsLine,
  data: DATA,
  forProject,
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  todayCount,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف رخصة أو عقداً أو اشتراكاً',
  today: true,
  alerts,
  alertTimes,
  wide: true,
  group: 'flow',
  order: 18,
}
