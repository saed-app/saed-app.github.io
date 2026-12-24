// اسم التطبيق وبجانبه شعاره «الصح والنقطة». الرسم نفسه الذي تُصنع منه الأيقونات في scripts/make-icons.mjs
export default function BrandName() {
  return (
    <span className="brand" role="img" aria-label="ساعد">
      <svg className="brand-mark" viewBox="11 15 78 70" aria-hidden="true">
        <circle cx="25" cy="53" r="14" />
        <path d="M47 74L78 26" strokeWidth="22" />
      </svg>
      <span aria-hidden="true">ساعد</span>
    </span>
  )
}
