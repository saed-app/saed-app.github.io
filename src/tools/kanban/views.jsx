import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Stepper } from '../../components/ui.jsx'

// ما بدأه المستخدم فعلاً لا نستطيع تخمينه، فالتعبئة التلقائية تضع كل شيء في «للتنفيذ»
export const DATA = bucketsData('kanban', { limit: 3, showDone: true })

export const { Page, Settings, Stats, Home, useHeadline, ranks } = createBuckets({
  id: 'kanban',
  DATA,
  spots: [
    { value: 'todo', label: 'للتنفيذ', tone: 'plain', rank: 0.3 },
    { value: 'doing', label: 'أعمل عليها', tone: 'accent', rank: 0, auto: false },
    { value: 'done', label: 'تمت', hint: 'آخر 7 أيام', tone: 'ink', rank: 1 },
  ],
  layout: 'columns',
  doneSpot: 'done',
  limits: ({ limit }) => ({ doing: limit }),
  empty: { title: 'شاهد شغلك وهو يتحرك', text: 'ابدأ بعدد قليل، وأنهِ ما بدأته قبل أن تفتح غيره.' },
  MoreSettings: ({ data, update }) => (
    <ToolSetting label="أقصى عدد تعمل عليه" hint="القليل يساعدك على الإنهاء">
      <Stepper label="أقصى عدد تعمل عليه" min={1} max={10} value={data.limit} onChange={(limit) => update({ limit })} />
    </ToolSetting>
  ),
})
