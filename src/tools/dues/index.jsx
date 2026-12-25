import { SolidSvg } from '../../components/Icons.jsx'
import { alerts, alertTimes, DATA, forProject, money, nextDays } from './logic.js'
import { Home, Page, Settings, Stats, todayCount, useHeadline } from './views.jsx'

function DuesLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M4 4.4a2 2 0 0 1 2-2h10.5a2 2 0 0 1 2 2v16.8l-2.4-1.6-2.4 1.6-2.4-1.6-2.4 1.6-2.4-1.6L4 21.2z" />
      <path className="cut-line" d="M8 7.4h6.6M8 11.2h3.6" strokeWidth="1.7" />
      <circle className="mark halo" cx="17" cy="14.6" r="4.4" strokeWidth="1.4" />
    </SolidSvg>
  )
}

export default {
  id: 'dues',
  name: 'المستحقات',
  description: 'ما لك عند غيرك وما عليك.',
  details: 'اكتب من عليه مبلغ لك ومن له مبلغ عليك، وسجّل كل دفعة، وترى كم بقي ومتى موعده.',
  settingsTitle: 'ضبط إعدادات المستحقات',
  statsTitle: 'تقرير ما لك وما عليك',
  how: ['اكتب الاسم والمبلغ وموعد الدفع', 'سجّل كل دفعة في يومها', 'إذا اكتمل المبلغ انتقل إلى «المكتملة»'],
  color: '#5E6B3A',
  family: 'clay',
  Icon: DuesLine,
  data: DATA,
  forProject,
  Page,
  Settings,
  Stats,
  Home,
  upcoming: nextDays,
  money,
  todayCount,
  useHeadline,
  supportsAdd: true,
  addLabel: 'أضف مبلغاً لك أو عليك',
  today: true,
  alerts,
  alertTimes,
  wide: true,
  group: 'flow',
  order: 17,
}
