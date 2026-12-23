import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, forProject } from './logic.js'
import { Home, Page, Settings, Stats } from './views.jsx'

function NotesLine(props) {
  return (
    <SolidSvg {...props}>
      <path className="ink" d="M7 2.5h7.2L20 8.3v10.2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3z" />
      <path className="mark halo" d="M14.2 2.5L20 8.3h-4.3a1.5 1.5 0 0 1-1.5-1.5z" strokeWidth="1.2" />
      <path className="cut-line" d="M8 12.7h8M8 16.7h5" strokeWidth="1.8" />
    </SolidSvg>
  )
}

export default {
  id: 'notes',
  name: 'الملاحظات',
  description: 'اكتب فكرتك قبل أن تنساها.',
  details: 'اكتب فكرتك في لحظتها، وصنّف ملاحظاتك لتجدها حين تحتاجها.',
  statsTitle: 'تقرير عدد الملاحظات',
  color: '#B5822A',
  family: 'paper',
  Icon: NotesLine,
  data: DATA,
  forProject,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'اكتب ملاحظة',
  wide: true,
  group: 'basics',
  order: 2,
}
