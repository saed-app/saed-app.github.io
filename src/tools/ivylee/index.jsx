import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function IvyleeLine(props) {
  return (
    <Svg {...props}>
      <path d="M10 6h10M10 12h10M10 18h10M4 4.5 5.5 4v4M4 16.5c0-1 2.5-1 2.5.3 0 1-2.5 1.7-2.5 3.2h2.6" />
    </Svg>
  )
}

export default {
  id: 'ivylee',
  name: 'ست مهام',
  description: 'قائمة مرتبة، واحدة بعد واحدة.',
  details: 'تكتب في آخر اليوم أهم ست مهام للغد بالترتيب، ثم تنجزها واحدة واحدة. تُنسب إلى إيفي لي.',
  how: ['اكتب مساءً أهم ست مهام للغد', 'رتبها حسب أهميتها', 'ابدأ بالأولى، ولا تنتقل قبل أن تنتهي'],
  color: '#9A5B34',
  family: 'clay',
  Icon: IvyleeLine,
  data: DATA,
  holdsTasks: {},
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  group: 'priority',
  order: 23,
}
