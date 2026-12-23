import { createContext, useContext } from 'react'

// الوضع المفتوح من الأداة: { tool, profile }، و profile فارغ للوضع الأساسي.
// منفصل عن profiles.js لأن toolData.js يقرأه، و profiles.js يستخدم toolData.js
export const ProfileContext = createContext(null)

// مخزن مشترك بين كل الأوضاع: المهام كلها في مكان واحد، ووضع كل مهمة مكتوب فيها (انظر taskPlaces.js)
const SHARED_KEY = 'tool:tasks'

export const placeOf = (toolId, profile) => (profile ? `${toolId}@${profile}` : toolId)

// مكان مهام الأداة في الوضع المفتوح، مثل matrix أو matrix@k3x
export function usePlace(toolId) {
  const scope = useContext(ProfileContext)
  return scope?.tool === toolId ? placeOf(toolId, scope.profile) : toolId
}

// كل وضع له مخزنه، والأساسي يبقى في مخزن الأداة نفسه، فلا يتغير شيء لمن لم يضف وضعاً
export function useScopedKey(key) {
  const scope = useContext(ProfileContext)
  if (!scope?.profile || key === SHARED_KEY) return key
  if (key === `tool:${scope.tool}` || key.startsWith('draft:')) return `${key}@${scope.profile}`
  return key
}
