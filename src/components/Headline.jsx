import { useProfiles } from '../core/profiles.js'
import { ProfileScope } from './Profiles.jsx'

// أهم معلومة في الأداة داخل كتلة عنوانها، من الوضع المفتوح: رقم كبير وتحته سطر يشرحه، مثل «1,650 ريال».
// كل أداة تعطيها بخطاف useHeadline يعيد { big, note }، أو null فيبقى اسم الأداة هو العنوان الكبير.
export default function Headline({ tool }) {
  const { ready, active } = useProfiles(tool.id)
  if (!ready || !tool.useHeadline) return null
  return (
    <ProfileScope key={active.id ?? 'main'} tool={tool} profile={active.id}>
      <Lines useHeadline={tool.useHeadline} />
    </ProfileScope>
  )
}

function Lines({ useHeadline }) {
  const headline = useHeadline()
  if (!headline) return null
  return (
    <>
      <p className="head-big">{headline.big}</p>
      {headline.note && <p className="head-note">{headline.note}</p>}
    </>
  )
}
