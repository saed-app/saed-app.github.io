import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'

export const DATA = bucketsData('effort')

export const { Page, Settings, Stats, Home, useHeadline, ranks } = createBuckets({
  id: 'effort',
  DATA,
  spots: [
    { value: 'quick', label: 'مكسب سريع', hint: 'أثر كبير وجهد قليل: ابدأ بها', tone: 'accent', rank: 0 },
    { value: 'major', label: 'عمل كبير', hint: 'أثر كبير وجهد كبير: خطط لها', tone: 'ink', rank: 0.3 },
    { value: 'fill', label: 'وقت الفراغ', hint: 'أثر قليل وجهد قليل: إن بقي وقت', tone: 'plain', rank: 0.5 },
    { value: 'waste', label: 'لا تستحق', hint: 'أثر قليل وجهد كبير: تجنبها', tone: 'soft', rank: 0.9 },
  ],
  layout: 'grid',
  empty: { title: 'ما الذي يستحق جهدك؟', text: 'قارن بين أثر المهمة وتعبها، وابدأ بما يعطيك أكثر بجهد أقل.' },
})
