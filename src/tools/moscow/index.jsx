import { SolidSvg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats } from './views.jsx'

function MoscowLine(props) {
  return (
    <SolidSvg {...props}>
      <rect className="mark" x="3" y="3.5" width="18" height="4.8" rx="1.6" />
      <rect className="ink" x="8" y="9.9" width="13" height="4.8" rx="1.6" />
      <rect className="ink" x="13" y="16.3" width="8" height="4.8" rx="1.6" />
    </SolidSvg>
  )
}

export default {
  id: 'moscow',
  name: 'يجب وينبغي ويمكن',
  description: 'حدد ما يدخل في التسليم وما ينتظر.',
  details: 'تتفق مع نفسك أو فريقك على ما لا بد منه في هذه المرحلة، وما يمكن تأجيله. تُعرف باسم «موسكو».',
  how: ['ابدأ بما لا يُسلَّم العمل دونه', 'ضع ما يمكن تأخيره في «ينبغي» و«يمكن»', 'اكتب بوضوح ما ليس في هذه المرحلة'],
  color: '#7D6328',
  family: 'paper',
  Icon: MoscowLine,
  data: DATA,
  holdsTasks: { ranks },
  Page,
  Settings,
  Stats,
  Home,
  supportsAdd: true,
  addLabel: 'ما الذي يحتاجه مشروعك؟',
  today: true,
  wide: true,
  group: 'priority',
  order: 25,
}
