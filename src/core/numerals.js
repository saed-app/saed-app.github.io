// شكل الأرقام في كل التطبيق: 123 أو ١٢٣ حسب إعدادات المظهر.
// أي رقم يعرضه التطبيق يمر من num، أو من دوال words.js و dates.js والقطع المشتركة في ui.jsx وهي تستدعيه.
// ولا يُحوَّل ما كتبه المستخدم بنفسه، مثل اسم مهمة أو رقم جوال، ولا رقم الإصدار.
let arabic = false

export const setNumerals = (kind) => {
  arabic = kind === 'arabic'
}

export const num = (value) =>
  arabic ? String(value).replace(/\d/g, (digit) => String.fromCharCode(0x660 + Number(digit))).replace(/%/g, '٪') : String(value)

// المبالغ فيها فاصلة للآلاف ونقطة للكسور، ولكل شكل علامتاه
export const amount = (text) => num(arabic ? text.replace(/,/g, '٬').replace(/\./g, '٫') : text)

// ما يُكتب بلوحة مفاتيح عربية يصير أرقاماً نحسب بها
export const latinDigits = (text) =>
  String(text)
    .replace(/[٠-٩]/g, (digit) => digit.charCodeAt(0) - 0x660)
    .replace(/[۰-۹]/g, (digit) => digit.charCodeAt(0) - 0x6f0)
