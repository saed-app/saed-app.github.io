import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import ToolTile from '../components/ToolTile.jsx'
import { SearchField } from '../components/ui.jsx'
import { tools } from '../tools/registry.js'

// البحث لا يفرق بين أشكال الألف والتاء والياء، ولا يتأثر بالتشكيل
const plain = (text) =>
  text.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()

// قائمة الأدوات. الضغط على أداة يفتح صفحتها في المتجر، وفيها الإضافة أو الإزالة وإعداداتها
export default function StorePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const words = plain(query).split(' ').filter(Boolean)
  const shown = tools.filter((tool) => words.every((word) => plain(`${tool.name} ${tool.description} ${tool.details}`).includes(word)))

  return (
    <div className="page">
      <PageHeader title="المتجر" />
      <div className="store-filter">
        <SearchField label="ابحث عن أداة" value={query} onChange={setQuery} />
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
