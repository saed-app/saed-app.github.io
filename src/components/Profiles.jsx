import { useMemo, useState } from 'react'
import { ProfileContext } from '../core/profileContext.js'
import { profilesOf, titleOf, useProfiles, useSavedProfiles } from '../core/profiles.js'
import { useDraft } from '../core/toolData.js'
import { DeleteIcon } from './Icons.jsx'
import { showToast } from './Toast.jsx'
import { Button, Field, FormSheet, IconAction, Sheet, TextInput } from './ui.jsx'

// كل ما بداخله يقرأ ويحفظ في هذا الوضع من الأداة
export function ProfileScope({ tool, profile, children }) {
  const value = useMemo(() => ({ tool: tool.id, profile }), [tool.id, profile])
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

// يعرض جزءاً من الأداة مرة لكل وضع، مثل ملخصها في الرئيسية. children دالة تستقبل الوضع واسمه الكامل وترتيبه
export function EachProfile({ tool, children }) {
  const [saved, , ready] = useSavedProfiles()
  if (!ready) return null
  const profiles = profilesOf(saved, tool.id)
  return profiles.map((profile, index) => (
    <ProfileScope key={profile.id ?? 'main'} tool={tool} profile={profile.id}>
      {children(profile, titleOf(tool, profiles, profile), index)}
    </ProfileScope>
  ))
}

// أسماء الأوضاع تحت عنوان الأداة. من عنده وضع واحد لا يرى شيئاً
export function ProfileTabs({ tool }) {
  const { profiles, active, select } = useProfiles(tool.id)
  if (profiles.length < 2) return null
  return (
    <div className="profile-tabs" role="group" aria-label="الأوضاع">
      {profiles.map((profile) => (
        <button key={profile.id ?? 'main'} type="button" className="profile-tab pressable" aria-pressed={profile.id === active.id} onClick={() => select(profile.id)}>
          {profile.name}
        </button>
      ))}
    </div>
  )
}

// في صفحة «ضبط» كل أداة: إضافة الأوضاع وتسميتها وحذفها
export function ProfileSettings({ tool }) {
  const { profiles, add, rename, remove } = useProfiles(tool.id)
  const { draft, open, patch, close } = useDraft(`profile:${tool.id}`)
  const [removing, setRemoving] = useState(null)
  const first = profiles.length === 1

  return (
    <section className="profile-settings">
      <header className="tool-settings-head">
        <h3>الأوضاع</h3>
      </header>
      <div className="stack-s">
        <p className="tool-settings-note">{first ? 'تستخدم الأداة لأكثر من غرض؟ أضف وضعاً لكل غرض، له ضبطه وما تكتبه فيه.' : 'لكل وضع ضبطه وما تكتبه فيه. اضغط على الاسم لتغييره.'}</p>
        {!first && (
          <ul className="profile-names">
            {profiles.map((profile) => (
              <li key={profile.id ?? 'main'}>
                <TextInput aria-label={`اسم وضع ${profile.name}`} placeholder={profile.name} maxLength={24} value={profile.text} onChange={(event) => rename(profile.id, event.target.value)} />
                {profile.id && (
                  <IconAction label={`حذف وضع ${profile.name}`} className="is-danger" onClick={() => setRemoving(profile)}>
                    <DeleteIcon size={22} />
                  </IconAction>
                )}
              </li>
            ))}
          </ul>
        )}
        <Button kind="ghost" onClick={() => open({ name: '', main: '' })}>أضف وضعاً</Button>
      </div>

      {draft && (
        <FormSheet
          title="وضع جديد"
          draft={draft}
          canSave={Boolean(draft.name.trim())}
          onClose={close}
          onSave={() => {
            add(draft.name, first ? draft.main : undefined)
            close()
            showToast(`«${draft.name.trim()}» جاهز. اضبطه كما تريد.`)
          }}
        >
          <Field label="اسم الوضع الجديد" hint="يبدأ فارغاً، وما عندك الآن يبقى في وضعه.">
            <TextInput data-autofocus placeholder="مثل: العمل" maxLength={24} value={draft.name} onChange={(event) => patch({ name: event.target.value })} />
          </Field>
          {first && (
            <Field label="اسم وضعك الحالي" hint="اختياري">
              <TextInput placeholder={profiles[0].name} maxLength={24} value={draft.main} onChange={(event) => patch({ main: event.target.value })} />
            </Field>
          )}
        </FormSheet>
      )}

      {removing && (
        <Sheet title={`حذف وضع «${removing.name}»؟`} onClose={() => setRemoving(null)}>
          <div className="sheet-body stack-s">
            <p>يُحذف ضبطه وكل ما كتبته فيه، ولا يمكن استعادته.{tool.holdsTasks && ' والمهام التي في أداة أو وضع آخر تبقى هناك.'}</p>
            <div className="wrap">
              <Button
                onClick={() => {
                  remove(removing.id)
                  setRemoving(null)
                  showToast('تم حذف الوضع.')
                }}
              >
                احذفه
              </Button>
              <Button kind="ghost" onClick={() => setRemoving(null)}>إلغاء</Button>
            </div>
          </div>
        </Sheet>
      )}
    </section>
  )
}
