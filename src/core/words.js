import { amount, latinDigits, num } from './numerals.js'

// العدد مع المعدود بالعربية: مهمة واحدة، مهمتان، 3 مهام، 11 مهمة، 100 مهمة
// forms: [المفرد وحده، المثنى، الجمع مع 3 إلى 10، المنصوب مع 11 إلى 99، المجرور مع 100]
export function countOf(number, [one, two, few, many, hundred = many]) {
  if (number === 1) return one
  if (number === 2) return two
  const rest = Math.floor(number) % 100
  const shown = num(number)
  if (!Number.isInteger(number)) return `${shown} ${hundred}`
  if (rest >= 3 && rest <= 10) return `${shown} ${few}`
  if (rest >= 11) return `${shown} ${many}`
  return `${shown} ${hundred}`
}

// بعد حرف جر أو فعل: منذ يومين، وأنجزت مهمتين
export const countAfter = (number, forms) => (number === 2 ? forms[1].replace(/ان$/, 'ين') : countOf(number, forms))

export const WORDS = {
  task: ['مهمة واحدة', 'مهمتان', 'مهام', 'مهمة'],
  note: ['ملاحظة واحدة', 'ملاحظتان', 'ملاحظات', 'ملاحظة'],
  habit: ['عادة واحدة', 'عادتان', 'عادات', 'عادة'],
  day: ['يوم واحد', 'يومان', 'أيام', 'يوماً', 'يوم'],
  step: ['خطوة واحدة', 'خطوتان', 'خطوات', 'خطوة'],
  session: ['جلسة واحدة', 'جلستان', 'جلسات', 'جلسة'],
  minute: ['دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة'],
  reminder: ['تذكير واحد', 'تذكيران', 'تذكيرات', 'تذكيراً', 'تذكير'],
  thing: ['شيء واحد', 'شيئان', 'أشياء', 'شيئاً', 'شيء'],
  project: ['مشروع واحد', 'مشروعان', 'مشاريع', 'مشروعاً', 'مشروع'],
  block: ['فترة واحدة', 'فترتان', 'فترات', 'فترة'],
  meeting: ['اجتماع واحد', 'اجتماعان', 'اجتماعات', 'اجتماعاً', 'اجتماع'],
  time: ['مرة واحدة', 'مرتان', 'مرات', 'مرة'],
  hour: ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'],
  win: ['إنجاز واحد', 'إنجازان', 'إنجازات', 'إنجازاً', 'إنجاز'],
  appointment: ['موعد واحد', 'موعدان', 'مواعيد', 'موعداً', 'موعد'],
  payment: ['دفعة واحدة', 'دفعتان', 'دفعات', 'دفعة'],
  renewal: ['تجديد واحد', 'تجديدان', 'تجديدات', 'تجديداً', 'تجديد'],
  followUp: ['متابعة واحدة', 'متابعتان', 'متابعات', 'متابعة'],
  request: ['طلب واحد', 'طلبان', 'طلبات', 'طلباً', 'طلب'],
  goal: ['هدف واحد', 'هدفان', 'أهداف', 'هدفاً', 'هدف'],
}

const NUMBER = new Intl.NumberFormat('ar-u-nu-latn', { maximumFractionDigits: 2, useGrouping: true })
export const formatNumber = (number) => amount(NUMBER.format(number).replace(/٬/g, ',').replace(/٫/g, '.'))

// يقبل الأرقام العربية والفارسية والفاصلة العربية، ويعيد رقماً أو null
export function parseNumber(text) {
  const clean = latinDigits(text)
    .replace(/[٬,\s]/g, '')
    .replace(/٫/g, '.')
  if (!/^\d*\.?\d+$|^\d+\.$/.test(clean)) return null
  return Number(clean)
}
