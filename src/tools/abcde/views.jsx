import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'

export const DATA = bucketsData('abcde')

export const { Page, Settings, Stats, Home } = createBuckets({
  id: 'abcde',
  DATA,
  spots: [
    { value: 'a', mark: 'أ', label: 'لا بد منها', hint: 'تركها يسبب مشكلة حقيقية', tone: 'accent' },
    { value: 'b', mark: 'ب', label: 'ينبغي إنجازها', hint: 'تركها يسبب إزعاجاً بسيطاً', tone: 'ink' },
    { value: 'c', mark: 'ج', label: 'يحسن إنجازها', hint: 'لا يضر تركها', tone: 'plain' },
    { value: 'd', mark: 'د', label: 'كلّف بها غيرك', hint: 'يستطيع غيرك إنجازها', tone: 'plain' },
    { value: 'e', mark: 'هـ', label: 'استغنِ عنها', hint: 'لم تعد تستحق وقتك', tone: 'soft' },
  ],
  layout: 'stack',
  empty: { title: 'أعطِ كل مهمة حرفاً', text: 'ولا تنتقل إلى «ب» قبل أن تنهي «أ».' },
})
