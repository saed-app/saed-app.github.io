import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'

export const DATA = bucketsData('moscow')

export const { Page, Settings, Stats, Home, ranks } = createBuckets({
  id: 'moscow',
  DATA,
  spots: [
    { value: 'must', label: 'يجب', hint: 'لا يُسلَّم العمل دونها', tone: 'accent', rank: 0 },
    { value: 'should', label: 'ينبغي', hint: 'مهمة ويمكن تأخيرها قليلاً', tone: 'ink', rank: 0.3 },
    { value: 'could', label: 'يمكن', hint: 'إضافة جميلة إن اتسع الوقت', tone: 'plain', rank: 0.5 },
    { value: 'wont', label: 'ليس الآن', hint: 'خارج هذه المرحلة', tone: 'soft', rank: 0.9 },
  ],
  layout: 'columns',
  empty: { title: 'ما الذي يدخل في هذه المرحلة؟', text: 'فرّق بين ما لا بد منه وما يمكن تأجيله، قبل أن تعد بموعد التسليم.' },
})
