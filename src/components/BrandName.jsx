// اسم التطبيق بالخط الكوفي، والمدّة بعد السين خردلية.
// علامات الوصل الخفية تبقي الحروف متصلة عند تغيّر لونها في كل المتصفحات
export default function BrandName() {
  return (
    <span className="brand" role="img" aria-label="ساعد">
      <span aria-hidden="true">
        {'س\u200D'}
        <span className="brand-stretch">{'\u200Dـــ\u200D'}</span>
        {'\u200Dاعد'}
      </span>
    </span>
  )
}
