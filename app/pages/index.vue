<script setup lang="ts">
/*
 * The home page. It has its own header and footer: the top of the page takes
 * the color of the song on the widget, and the site's header would sit on it
 * as a gray bar.
 */
import '~/home.css'

definePageMeta({ header: false, footer: false, layout: false })

const title = 'A Twitch bot that queues Spotify tracks'
const description = 'queueify lets your viewers request Spotify songs from Twitch chat or channel points, shows what is playing in an OBS overlay you design yourself, and runs entirely on your own machine.'
useSeo({ title, description, type: 'website' })
defineOgImage('Landing', { title, description: formatOgDescription(title, description) })

const GITHUB = 'https://github.com/conditionull/queueify'
const COFFEE = 'https://buymeacoffee.com/bobabeans'

// Which song the widget plays, and with it the color of the page.
const song = ref(0)
const colors = computed(() => {
  const { light, dark, panel, vivid } = HOME_SONGS[song.value]!
  return {
    '--field-l': light[0], '--ink-l': light[1], '--onink-l': light[2],
    '--field-d': dark[0], '--ink-d': dark[1], '--onink-d': dark[2],
    '--panel': panel, '--vivid': vivid,
  }
})

// The light/dark wipe uncovers the new colors, so they have to be there at
// once. Left to fade, the wipe would uncover the old ones.
const root = ref<HTMLElement | null>(null)
const colorMode = useColorMode()
watch(() => colorMode.preference, () => {
  root.value?.classList.add('hm-still')
  setTimeout(() => root.value?.classList.remove('hm-still'), 120)
}, { flush: 'sync' })

const RULES = [
  ['A minute between requests', '!delay 60'], ['Songs up to 6 minutes', '!duration 360'], ['3 songs each', '!songlimit 3'],
  ['No repeats for a while', '!repeatdelay 600'], ['Subs only', '!subonly on'], ['No explicit songs', '!explicit off'],
  ['Block a person', '!deny name'], ['Block an artist', '!blockartist name'], ['Close the queue', '!qoff'],
]
</script>

<template>
  <div ref="root" class="hm" :style="colors">
    <div class="hm-field">
      <header class="hm-top hm-in">
        <AppHeaderLogo />
        <nav aria-label="Main">
          <NuxtLink to="/getting-started/introduction">Docs</NuxtLink>
          <NuxtLink to="/themes/premade-themes" class="hm-wide">Themes</NuxtLink>
          <a :href="GITHUB" target="_blank" rel="noopener" class="hm-wide">GitHub</a>
        </nav>
        <a :href="COFFEE" target="_blank" rel="noopener" class="hm-coffee" aria-label="Buy me a coffee">
          <UIcon name="i-lucide-coffee" aria-hidden="true" />
          <span class="hm-wide">Buy me a coffee</span><span class="hm-slim">Coffee</span>
        </a>
        <ClientOnly>
          <UColorModeButton class="hm-mode" />
          <template #fallback><span class="hm-mode" /></template>
        </ClientOnly>
      </header>

      <main>
        <div class="hm-hero hm-in">
          <h1>Your stream,<br>chat’s soundtrack</h1>
          <div>
            <p>
              Spotify song requests for Twitch. Viewers ask in chat or with channel points, and an OBS widget
              you design shows what’s playing. Free and open source.
            </p>
            <DownloadButton size="lg" others />
          </div>
        </div>
        <HomePlayground v-model="song" />
        <div class="hm-in hm-split hm-after">
          <div>
            <h2>That’s the theme editor, more or less</h2>
            <p>
              Go on, drag the cover. The real one works the same way, on your own songs. Save it, and use it on
              stream right away.
            </p>
          </div>
          <p>
            It also has colors from the album art, cards, layers and locking, squiggle bars, song change
            animations, viewer rewards, milestone takeovers, ambience, Canvas blur and dim, snapping and guides,
            undo and revert, search for every setting, export and import, and over 2,000 icons.
            <NuxtLink to="/themes/theme-editor">What the editor does</NuxtLink>
          </p>
        </div>
      </main>
    </div>

    <HomeThemes />
    <HomeRequest />
    <HomeScenes />
    <HomeBuild />

    <section id="rules" class="hm-in hm-rules">
      <h2>Your queue, your rules</h2>
      <p class="hm-sub">
        Set them in the dashboard, or let your mods do it from chat. The bot says why a request didn’t go in, and
        redeems get their points back. If it talks too much, turn its replies off.
      </p>
      <dl>
        <div v-for="[rule, command] in RULES" :key="command">
          <dt>{{ rule }}</dt>
          <dd>{{ command }}</dd>
        </div>
      </dl>
      <p><NuxtLink to="/commands/chat-commands">Every chat command</NuxtLink></p>
    </section>

    <HomeRegulars />

    <section id="stats" class="hm-in hm-split hm-stats">
      <div>
        <h2>Every request, counted</h2>
        <p class="hm-sub">
          Top people, songs, and artists, why requests were turned away, and a row for every stream. The record
          stays on your computer. <NuxtLink to="/dashboard/stats">See the stats</NuxtLink>
        </p>
      </div>
      <img :src="homeImage('w-site-stats')" width="1440" height="900" loading="lazy" alt="The stats page, with the top requesters, songs, and artists">
    </section>

    <HomeRecaps />

    <section id="setup" class="hm-in hm-setup">
      <h2>Set up once, before you go live</h2>
      <p class="hm-sub">
        Download it and open it. The dashboard walks you through Twitch, Spotify, and OBS. You need OBS and Spotify
        Premium. <NuxtLink to="/getting-started/installation">Read the full setup</NuxtLink>
      </p>
      <div class="hm-facts">
        <div><h3>It runs on your computer</h3><p>Your logins and your request history stay there. Nothing to host.</p></div>
        <div><h3>Nothing needs a restart</h3><p>Change a setting, a chat message, or a theme mid-stream, and it’s live right away.</p></div>
        <div><h3>Updates are one click</h3><p>The dashboard tells you when there’s a new version.</p></div>
      </div>
    </section>

    <footer class="hm-end">
      <div class="hm-in">
        <div class="hm-split">
          <div>
            <h2>Go live with it tonight</h2>
            <DownloadButton size="lg" others />
          </div>
          <div>
            <p>
              Free, open source, and MIT licensed. There’s no paid version, and nothing is locked. If it saved you
              some hassle, you can buy me a coffee &lt;3
            </p>
            <p class="hm-thanks">
              <a :href="COFFEE" target="_blank" rel="noopener">Buy me a coffee</a>
              <a href="https://www.twitch.tv/sadrobotsdontcry" target="_blank" rel="noopener">sadrobotsdontcry on Twitch</a>
            </p>
          </div>
        </div>
        <div class="hm-foot">
          <span class="qf-wordmark">queueify</span>
          <nav aria-label="Footer">
            <NuxtLink to="/getting-started/introduction">Docs</NuxtLink>
            <NuxtLink to="/themes/premade-themes">Themes</NuxtLink>
            <a :href="`${GITHUB}/blob/main/CHANGELOG.md`" target="_blank" rel="noopener">What’s new</a>
            <a :href="GITHUB" target="_blank" rel="noopener">GitHub</a>
          </nav>
        </div>
      </div>
    </footer>
  </div>
</template>
