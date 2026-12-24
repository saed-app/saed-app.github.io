import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats, useHeadline } from './views.jsx'

function ListsLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="mark" x="17.2" y="3.4" width="3.8" height="3.8" rx="1.2" />
      <rect className="ink" x="17.2" y="10.1" width="3.8" height="3.8" rx="1.2" />
      <rect className="ink" x="17.2" y="16.8" width="3.8" height="3.8" rx="1.2" />
      <rect className="ink" x="3" y="3.4" width="12" height="3.8" rx="1.4" />
      <rect className="ink" x="3" y="10.1" width="12" height="3.8" rx="1.4" />
      <rect className="ink" x="3" y="16.8" width="12" height="3.8" rx="1.4" />
    </SolidSvg>
  )
}

export default {
  id: 'lists',
  name: 'القوائم',
  description: 'قوائم سريعة تشطب منها ما انتهى.',
  details: 'قائمة لكل شيء: ما تجهزه لعرض، أو ما تحتاجه في رحلة عمل، أو أسماء تتصل بها.',
  statsTitle: 'تقرير إنجاز القوائم',
  color: '#4F6F9E',
  family: 'blue',
  Icon: ListsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  useHeadline,
  supportsAdd: true,
  addLabel: 'قائمة جديدة',
  wide: true,
  group: 'basics',
  order: 8,
}
