import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats } from './views.jsx'

function AbcdeLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 7h5M4 12h9M4 17h13M18 4v9M15 10l3 3 3-3" />
    </Svg>
  )
}

export default {
  id: 'abcde',
  name: 'ترتيب أ ب ج د هـ',
  description: 'حرف لكل مهمة حسب ما يحدث لو تركتها.',
  details: 'تسأل عن كل مهمة: ماذا يحدث إن لم أنجزها؟ وتعطيها حرفاً، ثم تبدأ بحرف «أ». من طرق برايان تريسي.',
  how: ['أعطِ كل مهمة حرفاً', 'ابدأ بـ«أ» دائماً', 'كلّف غيرك بـ«د»، واستغنِ عن «هـ»'],
  color: '#5B5EA6',
  family: 'indigo',
  Icon: AbcdeLine,
  data: DATA,
  holdsTasks: { ranks },
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'priority',
  order: 24,
}
