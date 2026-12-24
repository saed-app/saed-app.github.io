import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useEnabledTools } from '../core/enabledTools.jsx'
import { num } from '../core/numerals.js'
import { getTool } from '../tools/registry.js'
import { JOBS } from '../tools/starters.js'
import { CheckIcon, PlusIcon } from './Icons.jsx'
import PageHeader from './PageHeader.jsx'
import { showToast } from './Toast.jsx'
import ToolTile from './ToolTile.jsx'

// الرئيسية لمن ليس عنده أدوات: سؤال واحد عن شغله، ثم أدوات تناسبه يضيفها بضغطة.
// الشغل المختار في سجل التنقل، فزر الرجوع في الجوال يعيد إلى السؤال
export default function Starter({ greeting, action }) {
  const { state } = useLocation()
  const job = JOBS.find((item) => item.id === state?.job)
  return job ? <Suggested key={job.id} job={job} action={action} /> : <Question greeting={greeting} action={action} />
}

function Question({ greeting, action }) {
  const navigate = useNavigate()
  return (
    <>
      <PageHeader title={greeting} action={action}>
        <p>ما شغلك؟ نقترح لك أدوات تبدأ بها.</p>
      </PageHeader>
      <div className="starter-jobs">
        {JOBS.map((job) => (
          <button type="button" key={job.id} className="choice pressable" onClick={() => navigate('/', { state: { job: job.id } })}>
            <strong>{job.label}</strong>
            <span>{job.hint}</span>
          </button>
        ))}
      </div>
      <p>أو اختر من المتجر بنفسك.</p>
      <button type="button" className="add-tools is-second pressable" onClick={() => navigate('/store')}>
        <PlusIcon size={20} />
        أضف أداة
      </button>
    </>
  )
}

function Suggested({ job, action }) {
  const navigate = useNavigate()
  const { addTools } = useEnabledTools()
  const tools = job.tools.map(getTool).filter(Boolean)
  const [skipped, setSkipped] = useState([])
  const picked = tools.filter((tool) => !skipped.includes(tool.id))

  // الصفحة نفسها تتغير، فنبدأها من أعلاها
  useEffect(() => {
    const page = document.querySelector('.app-main')
    if (page) page.scrollTop = 0
  }, [])

  function add() {
    addTools(picked.map((tool) => tool.id))
    navigate(`/tool/${picked[0].id}`)
    showToast('أدواتك جاهزة، وهذه أولها.')
  }

  return (
    <>
      <PageHeader title="أدوات تناسبك" action={action}>
        <p>ألغِ ما لا تحتاجه. وتجد غيرها في المتجر متى شئت.</p>
      </PageHeader>
      <div className="store-list starter-tools">
        {tools.map((tool) => {
          const on = picked.includes(tool)
          return (
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              className="store-row"
              key={tool.id}
              onClick={() => setSkipped(on ? [...skipped, tool.id] : skipped.filter((id) => id !== tool.id))}
            >
              <ToolTile tool={tool} />
              <span className="store-row-text">
                <span className="store-row-name">{tool.name}</span>
                <span className="store-row-description">{num(tool.description)}</span>
              </span>
              <span className={`check${on ? ' is-checked' : ''}`} aria-hidden="true">{on && <CheckIcon size={18} />}</span>
            </button>
          )
        })}
      </div>
      <div className="starter-actions">
        <button type="button" className="store-action pressable" disabled={picked.length === 0} onClick={add}>أضفها وابدأ</button>
        <button type="button" className="word-link" onClick={() => navigate(-1)}>اختر شغلاً آخر</button>
      </div>
    </>
  )
}
