import { amount, num } from '../../core/numerals.js'
import { BackspaceIcon } from '../../components/Icons.jsx'
import { showToast } from '../../components/Toast.jsx'
import { ToolSetting } from '../../components/ToolSettings.jsx'
import { Button, Section, Stats as StatTiles, Stepper } from '../../components/ui.jsx'
import { toDay, useDates } from '../../core/dates.js'
import { useToolAdd } from '../../core/toolAdd.js'
import { newId, useToolData } from '../../core/toolData.js'

export const DATA = { key: 'tool:calculator', defaults: { text: '', history: [], tax: 15 } }

const NUMBER = new Intl.NumberFormat('en', { maximumFractionDigits: 8 })
// السجل يُحفظ بأرقام 123 دائماً، ويتغير شكلها عند العرض فقط
const plain = (value) => NUMBER.format(value).replace('-', '−')
export const show = (value) => amount(plain(value))

// يقبل ما يُكتب من لوحة المفاتيح ومن الأرقام العربية، ويترك ما ليس حساباً
export const clean = (text) =>
  text
    .replace(/[٠-٩]/g, (digit) => digit.charCodeAt(0) - 0x660)
    .replace(/[*xX]/g, '×').replace(/\//g, '÷').replace(/-/g, '−').replace(/٫/g, '.').replace(/٪/g, '%')
    .replace(/[^\d.+−×÷%()]/g, '')

// يحسب العبارة دون تنفيذها ككود. والنسبة كحاسبة الجوال: 200+10% = 220. ويعيد null إن لم تكتمل
export function calculate(text) {
  const tokens = clean(text).match(/\d+\.?\d*|\.\d+|[+−×÷%()]/g) ?? []
  let at = 0
  // كل قيمة { value, percent }، و percent أنها كُتبت بعلامة %
  function unit() {
    const token = tokens[at++]
    if (token === '−') { const part = unit(); return part && { ...part, value: -part.value } }
    if (token === '+') return unit()
    let value
    if (token === '(') {
      value = sum()?.value
      if (tokens[at++] !== ')') return null
    } else value = Number(token)
    if (value === undefined || Number.isNaN(value)) return null
    let percent = false
    while (tokens[at] === '%') { at += 1; value /= 100; percent = true }
    return { value, percent }
  }
  function product() {
    let left = unit()
    while (left && (tokens[at] === '×' || tokens[at] === '÷')) {
      const operator = tokens[at++]
      const right = unit()
      if (!right) return null
      left = { value: operator === '×' ? left.value * right.value : left.value / right.value, percent: false }
    }
    return left
  }
  function sum() {
    let left = product()
    while (left && (tokens[at] === '+' || tokens[at] === '−')) {
      const sign = tokens[at++] === '+' ? 1 : -1
      const right = product()
      if (!right) return null
      left = { value: left.value + sign * (right.percent ? left.value * right.value : right.value), percent: false }
    }
    return left
  }
  const result = sum()
  if (!result || at < tokens.length || !Number.isFinite(result.value)) return null
  // 0.1 + 0.2 = 0.3
  return Number(result.value.toPrecision(12))
}

const KEYS = ['(', ')', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.']
const NAMES = { '÷': 'قسمة', '×': 'ضرب', '−': 'ناقص', '+': 'زائد', '%': 'نسبة', '.': 'فاصلة', '(': 'فتح قوس', ')': 'إغلاق قوس' }

export function Page() {
  const [data, update, ready] = useToolData(DATA.key, DATA.defaults)
  // زر + يبدأ عملية جديدة
  useToolAdd(() => update({ text: '' }))
  if (!ready) return null
  const result = calculate(data.text)
  const write = (text) => update({ text: clean(text) })

  function finish(value, note) {
    if (value === null) return
    update((state) => ({ text: clean(String(value)), history: [{ id: newId(), at: Date.now(), text: note ?? state.text, value }, ...state.history].slice(0, 100) }))
  }
  const round = (value) => Number(value.toFixed(2))

  return (
    <div className="tool-body">
      <div className="split">
        <div className="stack">
          <form className="calc-screen" onSubmit={(event) => { event.preventDefault(); finish(result) }}>
            <input className="field amount-field" dir="ltr" inputMode="none" autoComplete="off" aria-label="العملية" placeholder="0" value={data.text} onChange={(event) => write(event.target.value)} />
            <output dir="ltr" aria-label="النتيجة">{result === null ? '\u00a0' : `= ${show(result)}`}</output>
          </form>
          <div className="calc-keys" dir="ltr">
            <button type="button" className="pressable is-wide" onClick={() => update({ text: '' })}>مسح</button>
            <button type="button" className="pressable is-wide" aria-label="حذف آخر رقم" onClick={() => update((state) => ({ text: state.text.slice(0, -1) }))}><BackspaceIcon size={24} /></button>
            {KEYS.map((key) => <button type="button" key={key} className={`pressable${'÷×−+'.includes(key) ? ' is-sign' : ''}`} aria-label={NAMES[key]} onClick={() => update((state) => ({ text: state.text + key }))}>{num(key)}</button>)}
            <button type="button" className="pressable is-wide is-equal" aria-label="يساوي" onClick={() => finish(result)}>=</button>
          </div>
          <div className="wrap">
            <Button kind="ghost" disabled={result === null} onClick={() => finish(round(result * (1 + data.tax / 100)), `${plain(result)} + ضريبة ${data.tax}%`)}>أضف الضريبة {num(`${data.tax}%`)}</Button>
            <Button kind="ghost" disabled={result === null} onClick={() => finish(round(result / (1 + data.tax / 100)), `${plain(result)} دون ضريبة ${data.tax}%`)}>المبلغ دون الضريبة</Button>
            <Button kind="ghost" disabled={result === null} onClick={() => navigator.clipboard?.writeText(String(result)).then(() => showToast('تم النسخ.'), () => showToast('تعذر النسخ.'))}>انسخ الناتج</Button>
          </div>
        </div>
        {data.history.length > 0 && (
          <Section title="العمليات السابقة" action={<button type="button" className="text-button" onClick={() => { const { history } = data; update({ history: [] }); showToast('تم مسح العمليات.', () => update({ history })) }}>امسحها</button>}>
            <ul className="list">
              {data.history.slice(0, 20).map((row) => (
                <li key={row.id}>
                  <button type="button" className="item" onClick={() => write(String(row.value))}>
                    <span className="muted grow" dir="auto">{amount(row.text)}</span>
                    <strong className="ltr-num">{show(row.value)}</strong>
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </div>
  )
}

export function Settings() {
  const [data, update] = useToolData(DATA.key, DATA.defaults)
  return <ToolSetting label="نسبة الضريبة" hint="في السعودية 15%"><Stepper label="نسبة الضريبة" min={1} max={50} format={(value) => `${value}%`} value={data.tax} onChange={(tax) => update({ tax })} /></ToolSetting>
}

export function Stats() {
  const [{ history }] = useToolData(DATA.key, DATA.defaults)
  const { today } = useDates()
  return <StatTiles items={[{ label: 'عمليات اليوم', value: history.filter((row) => toDay(new Date(row.at)) === today).length }, { label: 'العمليات المحفوظة', value: history.length }]} />
}

export function Home() {
  const [data, , ready] = useToolData(DATA.key, DATA.defaults)
  if (!ready) return null
  const [last] = data.history
  return last ? <div className="home-line"><span className="muted" dir="auto">{amount(last.text)}</span><strong className="ltr-num">{show(last.value)}</strong></div> : <p className="muted">لا عمليات بعد.</p>
}
