import { Svg } from '../../components/Icons.jsx'
import { DATA, Home, Page, ranks, Settings, Stats } from './views.jsx'

function MoscowLine(props) {
  return (
    <Svg {...props}>
      <path d="M4 5h3v14H4zM10.5 5h3v10h-3zM17 5h3v6h-3z" />
    </Svg>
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
  wide: true,
  group: 'priority',
  order: 25,
}
