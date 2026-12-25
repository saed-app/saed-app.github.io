// يصنع أيقونات التطبيق (PNG وfavicon.svg) من شعار التطبيق «الصح والنقطة». شغّله بعد أي تغيير في الشعار:
//   node scripts/make-icons.mjs
// شعار «مساعد» (الحلقة والنقطة) مستقل عنه، وهو في src/components/Logo.jsx
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// الشعار على شبكة 100: خط مائل ونقطة قريبة منه دون أن تلمسه، ويُقرآن معاً علامة صح.
// الرسم نفسه بجانب اسم التطبيق في src/components/BrandName.jsx
const DOT = 'cx="25" cy="53" r="14"'
const STROKE = 'd="M47 74L78 26" stroke-width="22"'

// scale: حجم الشعار نسبة إلى الأيقونة. الأيقونة القابلة للقص (maskable) تحتاج هامشاً أكبر
function iconSvg(scale, radius = 0) {
  const offset = Number((50 - 50 * scale).toFixed(2))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100"${radius ? ` rx="${radius}"` : ''} fill="#DBA511"/><g transform="translate(${offset} ${offset}) scale(${scale})"><circle fill="#FFFDF8" ${DOT}/><path fill="none" stroke="#1D1B18" stroke-linecap="round" ${STROKE}/></g></svg>`
}

const ICONS = [
  { file: 'pwa-192.png', size: 192, scale: 0.72 },
  { file: 'pwa-512.png', size: 512, scale: 0.72 },
  { file: 'pwa-1024.png', size: 1024, scale: 0.72 },
  { file: 'maskable-512.png', size: 512, scale: 0.6 },
  { file: 'apple-touch-icon.png', size: 180, scale: 0.72 },
]

await writeFile('public/favicon.svg', `${iconSvg(0.82, 23)}\n`)
await mkdir('public/icons', { recursive: true })
for (const icon of ICONS) {
  const png = await sharp(Buffer.from(iconSvg(icon.scale)), { density: 1200 })
    .resize(icon.size, icon.size, { kernel: 'lanczos3' })
    .png()
    .toBuffer()
  await writeFile(`public/icons/${icon.file}`, png)
  console.log(`public/icons/${icon.file}`)
}

// أيقونات أندرويد رسوم متجهة. الجوال يقص أطراف أيقونة التطبيق بشكله، فالشعار فيها أصغر.
// وأيقونة الإشعار بيضاء، والجوال يلوّنها
const circlePath = (cx, cy, r) => `M${cx - r},${cy}a${r},${r} 0,1 0,${2 * r} 0a${r},${r} 0,1 0,${-2 * r} 0`
const androidVector = (size, scale, dot, line) => `<?xml version="1.0" encoding="utf-8"?>
<!-- يصنعه scripts/make-icons.mjs فلا تعدّله هنا -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${size}dp" android:height="${size}dp" android:viewportWidth="100" android:viewportHeight="100">
    <group android:pivotX="50" android:pivotY="50" android:scaleX="${scale}" android:scaleY="${scale}">
        <path android:fillColor="${dot}" android:pathData="${circlePath(25, 53, 14)}" />
        <path android:strokeColor="${line}" android:strokeWidth="22" android:strokeLineCap="round" android:pathData="M47,74L78,26" />
    </group>
</vector>
`
const ANDROID = 'android/app/src/main/res/drawable'
await writeFile(`${ANDROID}/ic_launcher_foreground.xml`, androidVector(108, 0.48, '#FFFDF8', '#1D1B18'))
await writeFile(`${ANDROID}/ic_stat_saed.xml`, androidVector(24, 1, '#FFFFFF', '#FFFFFF'))

// أيقونة تطبيق iPhone: مربعة كاملة بلا شفافية، والجوال يدوّر زواياها
await sharp('public/icons/pwa-1024.png').removeAlpha().png().toFile('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
