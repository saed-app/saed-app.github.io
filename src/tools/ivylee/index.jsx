import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, Settings, Stats } from './views.jsx'

function IvyleeLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="mark" x="12.7" y="3" width="8.3" height="4.9" rx="1.5" />
      <rect className="ink" x="3" y="3" width="8.3" height="4.9" rx="1.5" />
      <rect className="ink" x="12.7" y="9.55" width="8.3" height="4.9" rx="1.5" />
      <rect className="ink" x="3" y="9.55" width="8.3" height="4.9" rx="1.5" />
      <rect className="ink" x="12.7" y="16.1" width="8.3" height="4.9" rx="1.5" />
      <rect className="ink" x="3" y="16.1" width="8.3" height="4.9" rx="1.5" />
    </SolidSvg>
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
  today: true,
  group: 'priority',
  order: 23,
}
