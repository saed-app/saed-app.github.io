import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function WhysLine(props) {
  return (
    <Svg {...props}>
      <path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.100-1.5 2.3M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
    </Svg>
  )
}

export default {
  id: 'whys',
  name: 'لماذا؟ خمس مرات',
  description: 'ابحث عن أصل المشكلة.',
  details: 'تسأل «لماذا؟» مرة بعد مرة حتى تصل إلى السبب الذي إن عالجته لم تتكرر المشكلة. بدأت في مصانع تويوتا.',
  how: ['اكتب المشكلة كما حدثت', 'اسأل لماذا، ثم اسأل عن الجواب نفسه', 'اكتب ما يمنع تكرارها'],
  group: 'think',
  color: '#85503C',
  family: 'clay',
  Icon: WhysLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  order: 51,
}
