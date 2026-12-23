import { useContext, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useEnabledTools } from './enabledToolsContext.js'
import { placeOf, ProfileContext } from './profileContext.js'
import { profileData, profilesOf, selectProfile, useSavedProfiles } from './profiles.js'
import { useToolStores } from './toolData.js'

// ربط أي شيء بمشروع: المهمة مشروعها هو مكانها في أداة المشاريع (انظر taskPlaces.js)،
// والملاحظة والاجتماع والمصروف والجلسة فيها حقل project برقم المشروع.
// والأداة التي تُربط تعرّف forProject في ملفها (انظر registry.js)

const placesFor = (tools, saved) =>
  tools.flatMap((tool) => {
    const profiles = profilesOf(saved, tool.id)
    return profiles.map((profile) => ({ tool, profile, several: profiles.length > 1, store: profileData(tool, profile.id) }))
  })

// مشاريع المستخدم من كل أوضاع الأداة. وفارغة إذا لم تكن الأداة مضافة، فلا تظهر خانة المشروع
export function useProjects() {
  const { enabledTools } = useEnabledTools()
  const [saved] = useSavedProfiles()
  const places = placesFor(enabledTools.filter((tool) => tool.id === 'projects'), saved)
  const values = useToolStores(places.map((place) => place.store))
  const projects = places.flatMap(({ tool, profile, several }, index) =>
    values[index].items
      .filter((item) => item.title.trim())
      .map((item) => ({ id: item.id, state: item.state, name: several ? `${profile.name}: ${item.title}` : item.title, place: placeOf(tool.id, profile.id) })),
  )
  return { projects, nameOf: (id) => projects.find((project) => project.id === id)?.name }
}

// كل ما رُبط بمشروع في الأدوات المضافة، من كل أوضاعها: [{ tool, minutes, amount, currency, rows, open }]
export function useLinked() {
  const { enabledTools } = useEnabledTools()
  const [saved] = useSavedProfiles()
  const navigate = useNavigate()
  const places = placesFor(enabledTools.filter((tool) => tool.forProject), saved)
  const values = useToolStores(places.map((place) => place.store))
  return {
    any: places.length > 0,
    of: (id) =>
      places.map(({ tool, profile, several }, index) => ({
        key: placeOf(tool.id, profile.id),
        title: several ? `${tool.name}: ${profile.name}` : tool.name,
        minutes: 0,
        amount: 0,
        rows: [],
        ...tool.forProject(values[index], id),
        open(item) {
          selectProfile(tool.id, profile.id)
          navigate(`/tool/${tool.id}`, { state: { open: item } })
        },
      })),
  }
}

export const useInProjects = () => useContext(ProfileContext)?.tool === 'projects'

// صفحة المشروع تفتح ملاحظة أو اجتماعاً أو مصروفاً بعينه في أداته. والأداة تستدعيها بدالة الفتح
export function useOpened(open) {
  const { state, pathname } = useLocation()
  const navigate = useNavigate()
  const id = state?.open
  useEffect(() => {
    if (!id) return
    open(id)
    // حتى لا يُفتح مرة أخرى بعد إغلاقه وإعادة التحميل
    navigate(pathname, { replace: true, state: null })
  }, [id])
}
