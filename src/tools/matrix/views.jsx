import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'

export const DATA = bucketsData('matrix')

export const SPOTS = [
  { value: 'do', label: 'مهم وعاجل', hint: 'أنجزه الآن', tone: 'accent' },
  { value: 'plan', label: 'مهم غير عاجل', hint: 'حدد له موعداً', tone: 'ink' },
  { value: 'delegate', label: 'عاجل غير مهم', hint: 'كلّف به غيرك', tone: 'plain' },
  { value: 'drop', label: 'لا مهم ولا عاجل', hint: 'اتركه', tone: 'soft' },
]

export const { Page, Settings, Stats, Home } = createBuckets({
  id: 'matrix',
  DATA,
  spots: SPOTS,
  layout: 'grid',
  empty: { title: 'أين تضع وقتك؟', text: 'اسأل عن كل مهمة سؤالين: هل هي مهمة؟ وهل هي عاجلة؟' },
})
