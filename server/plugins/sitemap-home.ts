// Docus builds the sitemap from the pages in content/. The home page is
// app/pages/index.vue, so it has to be added by hand.
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('beforeResponse', (event, response) => {
    if (event.path.split('?')[0] !== '/sitemap.xml' || typeof response.body !== 'string') return
    // The first page's address, up to its path, is the site's own address.
    const site = response.body.match(/<loc>(https?:\/\/[^/<]+)/)?.[1] ?? ''
    response.body = response.body.replace(/(<urlset[^>]*>)/, `$1\n  <url>\n    <loc>${site}/</loc>\n  </url>`)
  })
})
