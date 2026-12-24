import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { manifestIcons } from './scripts/manifest-icons.mjs'

export default defineConfig({
  plugins: [
    react(),
    // يجعل التطبيق قابلاً للتثبيت، ويحفظ ملفاته على الجهاز ليعمل بدون إنترنت
    VitePWA({
      // نسجل الـ service worker بأنفسنا في main.jsx حتى نتجنبه داخل Capacitor
      injectRegister: false,
      // عند نشر نسخة جديدة تُحمَّل في الخلفية وتعمل فوراً، ويعيد التطبيق تحميل نفسه
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png', 'licenses/*.txt'],
      manifest: {
        name: 'ساعد',
        short_name: 'ساعد',
        description: 'مساحتك الخاصة لتنظيم يومك: اجمع الأدوات التي تحتاجها فقط في مكان واحد.',
        lang: 'ar',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FBF9F4',
        theme_color: '#DBA511',
        icons: manifestIcons(),
      },
      workbox: {
        // تفعيل النسخة الجديدة دون انتظار إغلاق النوافذ
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,txt}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  // مسارات نسبية حتى يعمل التطبيق لاحقاً داخل Capacitor
  base: './',
  // host: true يسمح بفتح التطبيق من الجوال على نفس شبكة الواي فاي
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
})
