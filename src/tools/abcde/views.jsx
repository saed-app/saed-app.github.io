import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'

export const DATA = bucketsData('abcde')

export const { Page, Settings, Stats, Home, ranks } = createBuckets({
  id: 'abcde',
  DATA,
  spots: [
    { value: 'a', mark: 'أ', label: 'لا بد منها', hint: 'تركها يسبب مشكلة حقيقية', tone: 'accent', rank: 0 },
    { value: 'b', mark: 'ب', label: 'ينبغي إنجازها', hint: 'تركها يسبب إزعاجاً بسيطاً', tone: 'ink', rank: 0.3 },
    { value: 'c', mark: 'ج', label: 'يحسن إنجازها', hint: 'لا يضر تركها', tone: 'plain', rank: 0.45 },
    { value: 'd', mark: 'د', label: 'كلّف بها غيرك', hint: 'يستطيع غيرك إنجازها', tone: 'plain', rank: 0.6 },
    { value: 'e', mark: 'هـ', label: 'استغنِ عنها', hint: 'لم تعد تستحق وقتك', tone: 'soft', rank: 0.9 },
  ],
  layout: 'stack',
  empty: { title: 'أعطِ كل مهمة حرفاً', text: 'ولا تنتقل إلى «ب» قبل أن تنهي «أ».' },
})
