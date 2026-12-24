import { bucketsData, createBuckets } from '../../components/TaskBuckets.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Stepper } from '../../components/ui.jsx'

export const DATA = bucketsData('plan135', { big: 1, mid: 3, small: 5 })

export const { Page, Settings, Stats, Home, useHeadline, ranks } = createBuckets({
  id: 'plan135',
  DATA,
  spots: [
    { value: 'big', label: 'كبيرة', hint: 'أهم ما في يومك', tone: 'accent', rank: 0 },
    { value: 'mid', label: 'متوسطة', tone: 'ink', rank: 0.3 },
    { value: 'small', label: 'صغيرة', hint: 'لا تأخذ وقتاً طويلاً', tone: 'plain', rank: 0.5 },
  ],
  layout: 'stack',
  daily: true,
  limits: ({ big, mid, small }) => ({ big, mid, small }),
  empty: { title: 'خطة يوم يمكن إنهاؤها', text: 'اختر عدداً محدوداً من المهام لليوم، ولا تزد عليه.' },
  MoreSettings: ({ data, update }) => (
    <>
      {[['big', 'المهام الكبيرة'], ['mid', 'المهام المتوسطة'], ['small', 'المهام الصغيرة']].map(([key, label]) => (
        <ToolSetting key={key} label={label} hint="كل يوم">
          <Stepper label={label} min={0} max={15} value={data[key]} onChange={(value) => update({ [key]: value })} />
        </ToolSetting>
      ))}
    </>
  ),
})
