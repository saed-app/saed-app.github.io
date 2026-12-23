const ICON_SIZES = { small: 22, medium: 28, large: 40 }

// أيقونة الأداة المصمتة بأحد مقاساتها الثلاثة، دون مربع خلفها
export default function ToolTile({ tool, size = 'medium' }) {
  return (
    <span className={`tool-tile is-${size}`}>
      <tool.Icon size={ICON_SIZES[size]} />
    </span>
  )
}
