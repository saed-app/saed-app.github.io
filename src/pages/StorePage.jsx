import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import ToolTile from '../components/ToolTile.jsx'
import { ToolChoice } from '../components/ToolSettings.jsx'
import { SearchField } from '../components/ui.jsx'
import { GROUPS } from '../tools/groups.js'
import { tools } from '../tools/registry.js'

// يبقى القسم المختار عند الرجوع من صفحة أداة
let lastGroup = null

// البحث لا يفرق بين أشكال الألف والتاء والياء، ولا يتأثر بالتشكيل
const plain = (text) =>
  text.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()

// قائمة الأدوات. الضغط على أداة يفتح صفحتها في المتجر، وفيها الإضافة أو الإزالة وإعداداتها
export default function StorePage() {
  const navigate = useNavigate()
  const [group, setGroup] = useState(lastGroup)
  const [query, setQuery] = useState('')
  const words = plain(query).split(' ').filter(Boolean)
  // البحث في كل الأدوات، مهما كان القسم المختار
  const shown = tools.filter((tool) =>
    words.length ? words.every((word) => plain(`${tool.name} ${tool.description} ${tool.details}`).includes(word)) : !group || tool.group === group,
  )

  function choose(value) {
    lastGroup = value
    setGroup(value)
    setQuery('')
  }

  return (
    <div className="page">
      <PageHeader title="المتجر" />
      <div className="store-filter">
        <SearchField label="ابحث عن أداة" value={query} onChange={setQuery} />
        <p className="muted">أدوات مرتبة حسب ما تحتاجه</p>
        <ToolChoice label="أدوات مرتبة حسب ما تحتاجه" options={[{ value: null, label: 'الكل' }, ...GROUPS]} value={words.length ? null : group} onChange={choose} />
      </div>
      {shown.length === 0 && <p className="muted">لا توجد أداة بهذا الاسم.</p>}
      <div className="store-list">
        {shown.map((tool) => (
          <button
            type="button"
            className="store-card pressable"
            key={tool.id}
            onClick={() => navigate(`/store/${tool.id}`)}
          >
            <ToolTile tool={tool} />
            <span className="store-card-text">
              <span className="store-card-name">{tool.name}</span>
              <span className="store-card-description">{tool.description}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
