<script setup lang="ts">
// Not fetched when it is needed: a browser remembers a failed import, so the
// demo would stay dead until a reload.
import { SONG_CHANGE_RULES, SONG_CHANGE_WIDGET } from '~/data/song-changes'

// Plays each song change on a real widget. The widget is in a shadow root, so
// its stylesheet and the docs' cannot touch each other.
const SONGS_HERE = HOME_SONGS.slice(0, 4)
const CHANGES = [
  { label: 'Art and text', ids: ['slide', 'fade', 'flip', 'pop', 'wipe', 'glitch', 'write'] },
  { label: 'Island', ids: ['island', 'island-bloom', 'island-bounce', 'island-slide'] },
]
const NAMES: Record<string, string> = {
  'slide': 'Slide', 'fade': 'Fade', 'flip': 'Flip', 'pop': 'Pop', 'wipe': 'Wipe', 'glitch': 'Glitch', 'write': 'Written by hand',
  // As under Island in the editor
  'island': 'Squeeze', 'island-bloom': 'Bloom', 'island-bounce': 'Bounce', 'island-slide': 'Slide',
}

const picked = ref('slide')
const stage = ref<HTMLElement | null>(null)
const host = ref<HTMLElement | null>(null)
let sheet: HTMLStyleElement | undefined
let widget: HTMLElement | undefined
let song = 0
let run = 0
let gone = false

function show(index: number) {
  const now = SONGS_HERE[index]!
  widget!.querySelector<HTMLImageElement>('.cover')!.src = now.cover
  widget!.querySelector('.title')!.textContent = now.title
  widget!.querySelector('.artist')!.textContent = now.artist
  widget!.style.setProperty('--album-vibrant', now.vivid)
  widget!.style.setProperty('--album-light', now.vivid)
  widget!.style.setProperty('--album-muted', now.vivid)
  widget!.style.setProperty('--album-dark', now.panel)
}

function build() {
  if (widget || !host.value) return
  const room = host.value.attachShadow({ mode: 'open' })
  room.innerHTML = `<style>${SONG_CHANGE_WIDGET}
    .title-wrapper > *, .title, .artist-wrapper > *, .artist { font-family: 'Familjen Grotesk', system-ui, sans-serif !important; }
    .progress { width: 38% !important; }</style><style></style>
    <div class="widget"><img class="cover" alt=""><div class="title-wrapper"><div class="title-container"><div class="title"></div></div></div>
    <div class="artist-wrapper"><div class="artist"></div></div><div class="progress-container"><div class="progress"></div></div></div>`
  sheet = room.querySelectorAll('style')[1]!
  widget = room.querySelector<HTMLElement>('.widget')!
  show(song)
}

async function play(id: string) {
  picked.value = id
  const mine = ++run
  build()
  if (!widget || !sheet) return
  widget.classList.remove('song-out', 'song-in')
  sheet.textContent = (SONG_CHANGE_RULES as Record<string, string>)[id]!
  // Read back, so a second press starts over instead of joining the first.
  void widget.offsetWidth
  const time = (name: string, usual: number) => Number.parseFloat(getComputedStyle(widget!).getPropertyValue(name)) || usual
  widget.classList.add('song-out')
  await pause(time('--qf-out-ms', 240))
  if (gone || mine !== run) return
  song = (song + 1) % SONGS_HERE.length
  show(song)
  widget.classList.remove('song-out')
  widget.classList.add('song-in')
  await pause(time('--qf-in-ms', 640))
  if (!gone && mine === run) widget.classList.remove('song-in')
}

// Plays once by itself the first time it is seen, unless motion is turned down.
let shown = false
whileSeen(stage, (seen) => {
  if (!seen || shown) return
  shown = true
  build()
  if (!prefersCalm() && !run) setTimeout(() => { if (!gone && !run) play(picked.value) }, 500)
}, 0.4)
onBeforeUnmount(() => { gone = true })
</script>

<template>
  <figure class="qd">
    <div
      ref="stage"
      class="qd-stage qd-change"
    >
      <div
        ref="host"
        class="qd-change-widget"
        role="img"
        aria-label="A widget changing songs"
      />
    </div>
    <div
      v-for="group in CHANGES"
      :key="group.label"
      class="qd-row"
    >
      <span>{{ group.label }}</span>
      <div class="qd-chips">
        <button
          v-for="id in group.ids"
          :key="id"
          type="button"
          :aria-pressed="picked === id"
          @click="play(id)"
        >
          {{ NAMES[id] }}
        </button>
      </div>
    </div>
  </figure>
</template>
