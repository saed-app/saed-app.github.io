import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats } from './views.jsx'

function AbcdeLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="ink" x="3" y="3" width="18" height="18" rx="3.5" />
      <path className="cut-line" d="M12 11v6.7" strokeWidth="2.5" />
      <path className="mark-line" d="M13.5 5.6c-1.7-.9-3.3.1-2.9 1.5.3.9 1.5 1 2.7.6l-3 1.2" strokeWidth="1.5" />
    </SolidSvg>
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
  addLabel: 'أضف مهمة وأعطها حرفاً',
  today: true,
  group: 'priority',
  order: 24,
}
