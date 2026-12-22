import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function LinksLine(props) {
  return (
    <Svg {...props}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L11.6 6.700M14 10a4 4 0 0 0-5.7 0l-3.100 3.100a4 4 0 0 0 5.700 5.700l1.500-1.500" />
    </Svg>
  )
}

export default {
  id: 'links',
  name: 'الروابط',
  description: 'روابط عملك التي تعود إليها.',
  details: 'مواقع وملفات ونماذج تحتاجها دائماً، مرتبة بأسماء تعرفها.',
  color: '#2F7894',
  family: 'blue',
  Icon: LinksLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  wide: true,
  group: 'basics',
  order: 16,
}
