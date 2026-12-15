import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const webRoot = dirname(fileURLToPath(import.meta.url));

/**
 * إعدادات Vite — PWA كاملة الأهلية مع تخزين مؤقت ذكي:
 * الاستجابات القديمة تُعرض فورًا ثم تُحدّث في الخلفية (Stale-While-Revalidate)
 * حتى يعمل التصميم الشمسي دون اتصال — وهو جوهر التجربة في بيئة إنترنت متقطع.
 *
 * الحزمة المشتركة تُستهلك من مصدرها مباشرة داخل المستودع (تجاوز نسخة CJS)
 * حتى تبقى الصادرات المسماة صريحة لـ Rollup وتصبح دورة التطوير فورية بلا إعادة بناء.
 * حاسبة التصميم نفسها تعمل على الجهاز من آخر ملف مدينة مخزَّن — حتى دون شبكة.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@shamsia/shared': resolve(webRoot, '../../packages/shared/src/index.ts'),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.svg'],
      manifest: {
        name: 'شمسية — تصميم أنظمة الطاقة الشمسية لليمن',
        short_name: 'شمسية',
        description: 'حاسبة تحجيم أنظمة الطاقة الشمسية، بيانات إشعاع لمدن يمنية، ومقارنة بالديزل — تعمل دون اتصال',
        dir: 'rtl',
        lang: 'ar',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#0b1220',
        theme_color: '#0b1220',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /\/v1\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'shamsia-api-cache',
              expiration: { maxEntries: 60, maxAgeSeconds: 86_400 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5174,
    proxy: {
      '/v1': { target: 'http://localhost:3002', changeOrigin: true },
    },
  },
  preview: {
    port: 5174,
    proxy: {
      '/v1': { target: 'http://localhost:3002', changeOrigin: true },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
