import { num } from '../core/numerals.js'

// أدوات بناء إعدادات الأدوات: كل إعداد بعنوانه وتحته خياراته كلمات تُختار، يفصل بينها خط رفيع.
//
// مثال داخل ملف أداة:
//   Settings: () => (
//     <>
//       <ToolSetting label="إظهار التاريخ"><Toggle ... /></ToolSetting>
//       <ToolSetting label="الترتيب"><ToolChoice options={...} value={...} onChange={...} /></ToolSetting>
//     </>
//   )

export function ToolSettingsPanel({ title, children }) {
  return (
    <section className="tool-settings">
      <header className="tool-settings-head">
        <h3>إعدادات {title}</h3>
      </header>
      <div className="tool-settings-grid">{children}</div>
    </section>
  )
}

export function ToolSetting({ label, hint, wide, children }) {
  return (
    <div className={`tool-setting${wide ? ' is-wide' : ''}`}>
      <span className="tool-setting-label">{label}</span>
      {hint && <span className="tool-setting-hint">{num(hint)}</span>}
      <div className="tool-setting-control">{children}</div>
    </div>
  )
}

export function ToolChoice({ label, options, value, onChange }) {
  return (
    <div className="tool-choice" role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`tool-choice-option pressable${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(option.value)}
          >
            {/* ما قيمته رقم كتبه التطبيق، مثل «قبله بـ3 أيام». وما قيمته نص قد يكون من كتابة المستخدم */}
            {typeof option.value === 'number' ? num(option.label) : option.label}
          </button>
        )
      })}
    </div>
  )
}
