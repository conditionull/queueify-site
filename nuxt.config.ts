export default defineNuxtConfig({
  extends: ['docus'],

  site: {
    // The deployed URL comes from NUXT_SITE_URL (set it in Vercel), so canonical
    // links and OG images are absolute. Locally it falls back to localhost.
    name: 'queueify',
  },

  // The hero headline's and wordmark's font, the one the queueify dashboard uses. Loaded
  // as Google serves it, with its width axis, which @nuxt/fonts would not ask
  // for - so that module is told to leave this family alone.
  app: {
    head: {
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,300..800&display=swap' },
      ],
    },
  },

  fonts: {
    families: [
      { name: 'Bricolage Grotesque', provider: 'none' },
      // The home page's face, and the ones its playground tries on. Named here
      // because the page sets them from a variable, where the module cannot
      // see them. The browser only fetches one when a page uses it.
      { name: 'Familjen Grotesk', weights: ['400 700'], styles: ['normal'], global: true },
      { name: 'Pixelify Sans', weights: [600], styles: ['normal'], global: true },
      { name: 'Fraunces', weights: [600], styles: ['normal'], global: true },
      { name: 'Caveat', weights: [700], styles: ['normal'], global: true },
      { name: 'Rajdhani', weights: [700], styles: ['normal'], global: true },
    ],
  },

  docus: {
    assistant: {
      enabled: false,
    },
  },

  // The queueify bot's Express server already listens on 3000 and 3001.
  devServer: {
    port: 3100,
  },
})
