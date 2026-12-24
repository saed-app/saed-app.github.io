import { ChevronDownIcon } from '../components/Icons.jsx'
import Toggle from '../components/Toggle.jsx'
import { useSettings } from '../core/settings.jsx'

const FONT_SIZES = [
  { value: 'small', label: 'صغير' },
  { value: 'medium', label: 'متوسط' },
  { value: 'large', label: 'كبير' },
]

const DATE_TYPES = [
  { value: 'hijri', label: 'هجري' },
  { value: 'gregorian', label: 'ميلادي' },
]

const NUMERALS = [
  { value: 'latin', label: '123' },
  { value: 'arabic', label: '١٢٣' },
]

const WEEK_DAYS = [
  { value: 'saturday', label: 'السبت' },
  { value: 'sunday', label: 'الأحد' },
  { value: 'monday', label: 'الإثنين' },
  { value: 'tuesday', label: 'الثلاثاء' },
  { value: 'wednesday', label: 'الأربعاء' },
  { value: 'thursday', label: 'الخميس' },
  { value: 'friday', label: 'الجمعة' },
]

// سطر فيه الاسم والقيمة الحالية مع سهم، والضغط عليه يفتح قائمة الجهاز الأصلية
function SelectRow({ label, value, options, onChange }) {
  const current = options.find((option) => option.value === value)
  return (
    <label className="settings-row select-row pressable">
      <span className="settings-row-label">{label}</span>
      <span className="select-value" aria-hidden="true">
        {current?.label}
        <ChevronDownIcon size={18} />
      </span>
      <select value={value} aria-label={label} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function AppearancePage() {
  const { fontSize, weekStart, homeDate, numerals, theme, updateSettings } = useSettings()

  return (
    <div className="settings-stack">
      <div className="settings-group">
        <div className="settings-row">
          <span className="settings-row-label">الوضع الداكن</span>
          <Toggle
            label="الوضع الداكن"
            checked={theme === 'dark'}
            onChange={(on) => updateSettings({ theme: on ? 'dark' : 'light' })}
          />
        </div>
        <SelectRow
          label="حجم الخط"
          value={fontSize}
          options={FONT_SIZES}
          onChange={(value) => updateSettings({ fontSize: value })}
        />
        <SelectRow
          label="بداية الأسبوع"
          value={weekStart}
          options={WEEK_DAYS}
          onChange={(value) => updateSettings({ weekStart: value })}
        />
        <SelectRow
          label="نوع التاريخ"
          value={homeDate}
          options={DATE_TYPES}
          onChange={(value) => updateSettings({ homeDate: value })}
        />
        <SelectRow
          label="شكل الأرقام"
          value={numerals}
          options={NUMERALS}
          onChange={(value) => updateSettings({ numerals: value })}
        />
      </div>
    </div>
  )
}
