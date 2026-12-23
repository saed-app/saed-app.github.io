import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function WhysLine(props) {
  return (
    <SolidSvg {...props}>
      <circle className="ink" cx="12" cy="12" r="9.5" />
      <path className="cut-line" d="M14.8 9.5a2.9 2.9 0 1 0-4.3 2.6c1 .6 1.5 1.1 1.5 2.1" strokeWidth="2.3" />
      <circle className="mark" cx="12" cy="17.4" r="1.5" />
    </SolidSvg>
  )
}

export default {
  id: 'whys',
  name: 'لماذا؟ خمس مرات',
  description: 'ابحث عن أصل المشكلة.',
  details: 'تسأل «لماذا؟» مرة بعد مرة حتى تصل إلى السبب الذي إن عالجته لم تتكرر المشكلة. بدأت في مصانع تويوتا.',
  settingsTitle: 'ضبط إعدادات البحث عن السبب',
  statsTitle: 'تقرير المشكلات وحلولها',
  how: ['اكتب المشكلة كما حدثت', 'اسأل لماذا، ثم اسأل عن الجواب نفسه', 'اكتب ما يمنع تكرارها'],
  color: '#85503C',
  family: 'clay',
  Icon: WhysLine,
  data: DATA,
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'مشكلة جديدة',
  group: 'think',
  order: 61,
}
