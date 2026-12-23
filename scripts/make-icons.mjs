// يصنع أيقونات التطبيق (PNG وfavicon.svg) من شعار التطبيق «الصح المسنود». شغّله بعد أي تغيير في الشعار:
//   node scripts/make-icons.mjs
// شعار «مساعد» (الحلقة والنقطة) مستقل عنه، وهو في src/components/Logo.jsx
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// الشعار على شبكة 100: الجزء الخردلي واقف على الأرض، والجزء الكبير يستند عليه
const SUPPORT = 'M5.5 43H32.5L53.78 81H26.78Z'
const CHECK = 'M67.5 19H94.5L59.78 81L46.28 56.89Z'

// scale: حجم الشعار نسبة إلى الأيقونة. الأيقونة القابلة للقص (maskable) تحتاج هامشاً أكبر
function iconSvg(scale, radius = 0) {
  const offset = Number((50 - 50 * scale).toFixed(2))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100"${radius ? ` rx="${radius}"` : ''} fill="#1D1B18"/><g transform="translate(${offset} ${offset}) scale(${scale})"><path fill="#DBA511" d="${SUPPORT}"/><path fill="#F8F5EE" d="${CHECK}"/></g></svg>`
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
