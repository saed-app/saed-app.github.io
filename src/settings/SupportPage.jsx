import { useState } from 'react'
import { MailIcon } from '../components/Icons.jsx'
import { SUPPORT_EMAIL } from '../config.js'
import { isPhoneApp } from '../core/phone.js'

const FAQ = [
  {
    question: 'كيف أضيف أداة؟',
    answer: 'من المتجر، اضغط الأداة ثم «إضافة الأداة».',
  },
  {
    question: 'كيف أزيل أداة؟',
    answer: 'افتح الأداة ثم «ضبط»، وتجد «إزالة الأداة» في آخر الصفحة. وتبقى بياناتها إن أعدتها.',
  },
  {
    question: 'كيف أغيّر ترتيب الأدوات؟',
    answer: 'افتح «أدواتي»، ثم اضغط مطولاً على الأداة واسحبها.',
  },
  {
    question: 'أين تُحفظ بياناتي؟',
    answer: 'على جهازك فقط. وإن مسحت بيانات المتصفح مُسحت معها.',
    phoneAnswer: 'على جوالك فقط. وإن حذفت التطبيق حُذفت معه.',
  },
  {
    question: 'هل تصلني التذكيرات وساعد مغلق؟',
    answer: 'لا، تعمل وهو مفتوح فقط. وما فاتك تجده عند فتحه.',
    phoneAnswer: 'نعم، إذا سمحت بالإشعارات. وافتح ساعد مرة كل أسبوع على الأقل، حتى تتجدد التذكيرات المتكررة.',
  },
  {
    question: 'نسيت رمز القفل، ماذا أفعل؟',
    answer: 'اضغط «نسيت الرمز» في شاشة القفل. وستحتاج إلى مسح بياناتك، فهي على جهازك فقط.',
  },
]

// النسخ عبر المتصفح يحتاج اتصالاً آمناً، فنستخدم طريقة احتياطية إن لم يتوفر
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.append(field)
    field.select()
    const copied = document.execCommand('copy')
    field.remove()
    return copied
  }
}

export default function SupportPage() {
  const [showEmail, setShowEmail] = useState(false)
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    setCopied(await copyText(SUPPORT_EMAIL))
  }

  return (
    <div className="settings-stack">
      <section>
        <h3 className="settings-title">الأسئلة الشائعة</h3>
        <div className="settings-group">
          {FAQ.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary>{item.question}</summary>
              <p>{(isPhoneApp() && item.phoneAnswer) || item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section>
        <h3 className="settings-title">تواصل معنا</h3>
        <div className="settings-group">
          <button
            type="button"
            className="settings-row settings-link pressable"
            aria-expanded={showEmail}
            onClick={() => setShowEmail((open) => !open)}
          >
            <span className="settings-row-icon">
              <MailIcon size={20} active={showEmail} />
            </span>
            <span className="settings-row-label">راسلنا</span>
          </button>
          {showEmail && (
            <div className="support-email">
              <span className="support-email-address" dir="ltr">
                {SUPPORT_EMAIL}
              </span>
              <button type="button" className="copy-button pressable" onClick={handleCopy}>
                {copied ? 'تم النسخ' : 'نسخ'}
              </button>
            </div>
          )}
        </div>
        <p className="settings-hint">
          انسخ العنوان وراسلنا من بريدك.
        </p>
      </section>
    </div>
  )
}
