import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function LinksLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink-line" d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7l-1.2 1.2" strokeWidth="2.9" />
      <path className="mark-line" d="M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.2-1.2" strokeWidth="2.9" />
    </SolidSvg>
  )
}

export default {
  id: 'links',
  name: 'الروابط',
  description: 'روابط عملك التي تعود إليها.',
  details: 'مواقع وملفات ونماذج تحتاجها دائماً، مرتبة بأسماء تعرفها.',
  statsTitle: 'تقرير الروابط الأكثر فتحاً',
  color: '#2F7894',
  family: 'blue',
  Icon: LinksLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'أضف رابطاً',
  wide: true,
  group: 'basics',
  order: 16,
}
