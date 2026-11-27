// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-27',
  future: { compatibilityVersion: 5 },
  devtools: { enabled: true },
  app: {
    head: { htmlAttrs: { lang: 'hr' } }
  }
})
