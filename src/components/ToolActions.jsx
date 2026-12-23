import { useToolPages } from '../core/navigation.js'

// على اللابتوب لا يوجد الشريط السفلي، فضبط الأداة وحصيلتها كلمتان في آخر عنوانها
export default function ToolActions({ tool }) {
  const { current, open } = useToolPages(tool)
  const pages = [
    ['settings', 'ضبط'],
    ['stats', 'حصيلة'],
  ]

  return (
    <div className="tool-actions">
      {pages.map(([page, label]) => (
        <button
          key={page}
          type="button"
          className="word-tab"
          aria-label={`${label} ${tool.name}`}
          aria-current={current === page ? 'page' : undefined}
          onClick={() => open(page)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
