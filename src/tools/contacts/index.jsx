import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function ContactsLine(props) {
  return (
    <Svg {...props}>
      <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c0-4 3.2-6 7.5-6s7.5 2 7.5 6" />
    </Svg>
  )
}

export default {
  id: 'contacts',
  name: 'جهات العمل',
  description: 'من تعرفه في العمل، وآخر تواصل معه.',
  details: 'أرقام العملاء والموردين والزملاء، وما اتفقتم عليه، ومتى تواصلت مع كل واحد آخر مرة.',
  color: '#7B5C3E',
  family: 'clay',
  Icon: ContactsLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  wide: true,
  group: 'flow',
  order: 15,
}
