// السجل المركزي للأدوات.
// لإضافة أداة جديدة: أنشئ الملف src/tools/<اسم-الأداة>/index.jsx وسيظهر تلقائياً في المتجر،
// دون تعديل أي ملف آخر في التطبيق. انظر tools/notes/index.jsx مثالاً.
//
// كل ملف أداة يصدّر كائناً فيه:
//   id          معرّف ثابت بالإنجليزية (لا يتغير بعد النشر لأن البيانات مرتبطة به)
//   name        اسم الأداة
//   description وصف قصير يظهر في قائمة المتجر
//   details     شرح مبسط يظهر في صفحة التعريف بالأداة
//   how         اختياري: خطوات استخدام التقنية، تظهر في صفحة التعريف بها
//   group       قسمها في المتجر، من tools/groups.js
//   family      اسم عائلتها اللونية من theme.css، مثل paper أو blue
//   Icon        رسم أيقونتها المصمتة بمكوّن SolidSvg من components/Icons.jsx، وفيها لمسة خردلية واحدة
//   Page        مكوّن صفحتها (الأداة نفسها)
//   Settings    اختياري: مكوّن إعداداتها، ويُفتح من «ضبط» في الشريط السفلي
//   Stats       اختياري: مكوّن إحصائياتها، ويُفتح من «تقرير» في الشريط السفلي
//   settingsTitle  اختياري: عنوان صفحة ضبطها، إذا لم يناسبها «ضبط إعدادات <اسم الأداة>»
//   statsTitle     عنوان صفحة تقريرها، ويوضح تقرير في ماذا، مثل «تقرير دقائق التركيز»
//   data        اختياري: { key, defaults } مخزن بياناتها في core/toolData.js
//   shared      اختياري: true إذا كانت كل أوضاعها في مخزن واحد، فتذكيراتها تُحسب مرة واحدة (انظر core/profiles.js)
//   forProject  اختياري: (data, رقم المشروع) => { minutes, amount, currency, rows } ما رُبط منها بالمشروع (انظر core/projects.js)
//   holdsTasks  اختياري: للأدوات التي فيها مهام، فتشارك مهامها وتُعبأ من غيرها. ranks ترتيب أجزائها (انظر core/taskPlaces.js)
//   Home        اختياري: ملخصها في الرئيسية. الفارغ يكون <p className="muted"> وحدها، فلا يظهر
//   today       اختياري: true إذا كان ملخصها مما يخص اليوم، فيظهر في الرئيسية
//   useHeadline اختياري: خطاف يعيد أهم معلومة في الأداة { big, note } لكتلة عنوانها، أو null (انظر components/Headline.jsx)
//   todayCount  اختياري: (data, today) => [العدد، الكلمة من WORDS] لسطر «عندك…» في الرئيسية. والمهام تُعد وحدها
//   upcoming    اختياري: (data, today) => [{ id, day, time, title, note }] ما له موعد بعد اليوم (انظر components/Upcoming.jsx، ولا يُعرض في الرئيسية الآن)
//   money       اختياري: (data, today) => [{ label, value }] أسطر المال في الرئيسية على اللابتوب (انظر components/WorkSide.jsx)
//   alerts      اختياري: (data, now, store) تعيد التذكيرات التي حان وقتها، ويعرضها components/Reminders.jsx
//   alertTimes  لازم مع alerts: (data, أيام الشهر القادم) تعيد أوقات تذكيراتها، ليجدولها الجوال فتصل والتطبيق مغلق (انظر components/PhoneAlerts.jsx)
//   tick        اختياري: (store, now) تُستدعى كل ثوانٍ والتطبيق مفتوح، مثل انتهاء جلسة التركيز
//   Background  اختياري: مكوّن دون شكل يعمل ما دامت الأداة مضافة، مثل صوت التركيز
//   wide        اختياري: true إذا كانت الأداة تملأ عرض اللابتوب بنفسها. ومن دونه يظهر تقريرها بجانبها هناك
//   supportsAdd اختياري: true إذا كانت تبدأ عنصراً جديداً، وتستدعي صفحتها useToolAdd من core/toolAdd.js
//   addLabel    اختياري: كلمة سطر الكتابة أسفل صفحتها، مثل «اكتب مهمة». ومن دونها لا يظهر السطر
//   order       ترتيبها في المتجر

const modules = import.meta.glob('./*/index.jsx', { eager: true })

export const tools = Object.values(modules)
  .map((module) => module.default)
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

export function getTool(id) {
  return tools.find((tool) => tool.id === id)
}
