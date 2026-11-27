// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-27',
  future: { compatibilityVersion: 5 },
  devtools: { enabled: true },
  modules: ['@nuxt/fonts', '@nuxt/image'],
  css: ['~/assets/css/main.css'],
  app: {
    head: { htmlAttrs: { lang: 'hr' } }
  },
  fonts: {
    defaults: {
      subsets: ['latin', 'latin-ext']
    },
    families: [
      { name: 'Monomaniac One HR', src: '/fonts/monomaniac-one.woff2', weight: 400, preload: true },
      { name: 'Albert Sans', provider: 'google', weights: ['400 700'], styles: ['normal', 'italic'] },
      { name: 'Fira Code', provider: 'google', weights: [400] }
    ]
  },
  image: {
    format: ['avif', 'webp'],
    quality: 80
  }
})
