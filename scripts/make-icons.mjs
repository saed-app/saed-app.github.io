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

// أيقونة تطبيق iPhone: مربعة كاملة بلا شفافية، والجوال يدوّر زواياها
await sharp('public/icons/pwa-1024.png').removeAlpha().png().toFile('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
