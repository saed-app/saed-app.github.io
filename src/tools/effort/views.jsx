import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'

export const DATA = bucketsData('effort')

export const { Page, Settings, Stats, Home } = createBuckets({
  id: 'effort',
  DATA,
  spots: [
    { value: 'quick', label: 'مكسب سريع', hint: 'أثر كبير وجهد قليل: ابدأ بها', tone: 'accent' },
    { value: 'major', label: 'عمل كبير', hint: 'أثر كبير وجهد كبير: خطط لها', tone: 'ink' },
    { value: 'fill', label: 'وقت الفراغ', hint: 'أثر قليل وجهد قليل: إن بقي وقت', tone: 'plain' },
    { value: 'waste', label: 'لا تستحق', hint: 'أثر قليل وجهد كبير: تجنبها', tone: 'soft' },
  ],
  layout: 'grid',
  empty: { title: 'ما الذي يستحق جهدك؟', text: 'قارن بين أثر المهمة وتعبها، وابدأ بما يعطيك أكثر بجهد أقل.' },
})
