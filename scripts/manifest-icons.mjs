import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const ICONS = [
  { file: 'icons/pwa-192.png', sizes: '192x192' },
  { file: 'icons/pwa-512.png', sizes: '512x512' },
  { file: 'icons/pwa-1024.png', sizes: '1024x1024' },
  { file: 'icons/maskable-512.png', sizes: '512x512', purpose: 'maskable' },
]

// أيقونات التطبيق المثبت. Chrome لا يحدّث أيقونة من ثبّت التطبيق إلا إذا تغيّر رابطها،
// فنضيف إلى الرابط بصمة الرسم: تتغير وحدها كلما تغيّرت الأيقونة، وأسماء الملفات تبقى كما هي
export function manifestIcons() {
  return ICONS.map(({ file, ...rest }) => {
    const mark = createHash('sha256').update(readFileSync(`public/${file}`)).digest('hex').slice(0, 8)
    return { src: `${file}?v=${mark}`, type: 'image/png', ...rest }
  })
}
