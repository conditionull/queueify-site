<script setup lang="ts">
/*
 * A widget to take apart. Every part is placed in the board's own units
 * (--u in home.css, a fraction of the board's width), so the whole thing
 * scales with the page and nothing has to be measured before it is drawn.
 */
const song = defineModel<number>({ required: true })
const now = computed(() => HOME_SONGS[song.value]!)

// Each one is a look-… class on the board. The bare names are Tailwind's: its
// `outline` drew a black line around the whole board.
const LOOKS = [
  ['gradient', 'Gradients'], ['outline', 'Outlines'], ['shadow', 'Drop shadows'], ['wave', 'Waveform'], ['label', 'Labels'],
  ['next', 'Up next'], ['pop', 'Pop out'], ['spin', 'Spin'], ['pixel', 'Pixelate'], ['round', 'Round cover'],
] as const
const FONTS = [['Bricolage Grotesque', 700], ['Pixelify Sans', 600], ['Fraunces', 600], ['Caveat', 700], ['Rajdhani', 700]] as const
const BARS = Array.from({ length: 48 }, (_, i) => Math.round(10 + Math.abs(Math.sin(i * 0.55) * 30 + Math.sin(i * 1.7) * 14)))

const on = reactive(new Set<string>())
const font = ref(0)
const toggle = (look: string) => { if (!on.delete(look)) on.add(look) }

/* ------------------------------------------------------------- dragging */

type Part = 'panel' | 'next' | 'bar' | 'artist' | 'title' | 'cover' | 'label'
const at = reactive<Record<Part, [number, number]>>({ panel: [0, 0], next: [0, 0], bar: [0, 0], artist: [0, 0], title: [0, 0], cover: [0, 0], label: [0, 0] })
const undo = ref<{ part: Part, was: [number, number] }[]>([])
const held = ref<Part | null>(null)
const guides = reactive<{ x: number | null, y: number | null }>({ x: null, y: null })
const board = ref<HTMLElement | null>(null)

const place = (part: Part) => ({ translate: `calc(${at[part][0]} * var(--u)) calc(${at[part][1]} * var(--u))` })
const tag = (part: Part) => ({
  'data-part': part,
  'tabindex': 0,
  'class': ['hm-part', `hm-${part}`, { held: held.value === part }],
  'style': place(part),
  'onPointerdown': (event: PointerEvent) => grab(event, part),
  'onKeydown': (event: KeyboardEvent) => nudge(event, part),
})

const unit = () => parseFloat(getComputedStyle(board.value!).getPropertyValue('--units'))
const SNAP = 9

function grab(event: PointerEvent, part: Part) {
  if (event.button !== 0) return
  const el = event.currentTarget as HTMLElement
  // A finger on the panel may be scrolling the page (see touch-action in
  // home.css), and then the browser takes the pointer back with pointercancel.
  if (event.pointerType === 'mouse') event.preventDefault()
  el.focus({ preventScroll: true })
  el.setPointerCapture(event.pointerId)

  const u = board.value!.clientWidth / unit()
  const was: [number, number] = [...at[part]]
  const box = (other: HTMLElement) => {
    const [x, y] = at[other.dataset.part as Part]
    return { x: other.offsetLeft / u + x, y: other.offsetTop / u + y, w: other.offsetWidth / u, h: other.offsetHeight / u }
  }
  const others = [...board.value!.querySelectorAll<HTMLElement>('[data-part]')].filter(other => other !== el && other.offsetWidth).map(box)
  const home = { x: el.offsetLeft / u, y: el.offsetTop / u, w: el.offsetWidth / u, h: el.offsetHeight / u }
  held.value = part

  /** Where to snap along one axis: edge to edge first, then middle to middle. */
  const snap = (start: number, size: number, edges: number[], middles: number[]) => {
    const edge = edges.find(line => Math.abs(start - line) < SNAP)
    if (edge !== undefined) return { start: edge, line: edge }
    const middle = middles.find(line => Math.abs(start + size / 2 - line) < SNAP)
    return middle === undefined ? { start, line: null } : { start: middle - size / 2, line: middle }
  }

  const move = (to: PointerEvent) => {
    let x = home.x + was[0] + (to.clientX - event.clientX) / u
    let y = home.y + was[1] + (to.clientY - event.clientY) / u
    guides.x = guides.y = null
    if (!to.ctrlKey) {
      const across = snap(x, home.w, others.map(o => o.x), others.map(o => o.x + o.w / 2))
      const down = snap(y, home.h, others.map(o => o.y), others.map(o => o.y + o.h / 2))
      x = across.start
      y = down.start
      guides.x = across.line
      guides.y = down.line
    }
    at[part] = [Math.round(x - home.x), Math.round(y - home.y)]
  }
  const done = (ended: PointerEvent) => {
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', done)
    el.removeEventListener('pointercancel', done)
    held.value = guides.x = guides.y = null
    // It was a scroll, not a drag.
    if (ended.type === 'pointercancel') at[part] = was
    else if (at[part][0] !== was[0] || at[part][1] !== was[1]) undo.value.push({ part, was })
  }
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', done)
  el.addEventListener('pointercancel', done)
}

function nudge(event: KeyboardEvent, part: Part) {
  const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[event.key]
  // Alt or Cmd with an arrow is the browser's own Back and Forward.
  if (!by || event.altKey || event.ctrlKey || event.metaKey) return
  event.preventDefault()
  const [x, y] = at[part]
  const step = event.shiftKey ? 10 : 1
  undo.value.push({ part, was: [x, y] })
  at[part] = [x + by[0] * step, y + by[1] * step]
}

function undoLast() {
  const last = undo.value.pop()
  if (last) at[last.part] = last.was
}
function reset() {
  undo.value = []
  for (const part of Object.keys(at) as Part[]) at[part] = [0, 0]
  on.clear()
  font.value = 0
  song.value = 0
}
const touched = computed(() => undo.value.length > 0 || on.size > 0 || font.value > 0 || song.value > 0)

/* ------------------------------------------------------------ the cover */

// Pixelated is a small copy drawn big, the way the widget does it.
const chunky = ref<Record<string, string>>({})
watch([now, () => on.has('pixel')], async ([{ cover }, wanted]) => {
  if (!wanted || chunky.value[cover]) return
  const image = new Image()
  image.src = cover
  await image.decode().catch(() => {})
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 14
  canvas.getContext('2d')!.drawImage(image, 0, 0, 14, 14)
  chunky.value[cover] = canvas.toDataURL()
})
const cover = computed(() => (on.has('pixel') && chunky.value[now.value.cover]) || now.value.cover)
</script>

<template>
  <div class="hm-in">
    <div class="hm-stage">
      <div ref="board" class="hm-board" :class="[...on].map(look => `look-${look}`)" :style="{ '--face': `'${FONTS[font]![0]}'`, '--weight': FONTS[font]![1] }">
        <div v-bind="tag('panel')" role="img" aria-label="The panel. Arrow keys move it" />
        <div v-bind="tag('next')">Up next <b>{{ HOME_SONGS[(song + 1) % 4]!.title }}</b></div>
        <div v-bind="tag('bar')" role="img" aria-label="The progress bar. Arrow keys move it">
          <i v-for="(height, i) in BARS" :key="i" :class="{ played: i < 19 }" :style="{ '--h': height }" />
        </div>
        <div v-bind="tag('artist')"><span :key="song" class="hm-swap">{{ now.artist }}</span></div>
        <div v-bind="tag('title')"><span :key="song" class="hm-swap">{{ now.title }}</span></div>
        <div v-bind="tag('cover')" role="img" aria-label="The album cover. Arrow keys move it">
          <Transition name="hm-fade" :duration="400"><img :key="cover" :src="cover" alt="" draggable="false"></Transition>
        </div>
        <div v-bind="tag('label')">Now playing</div>
        <div v-if="guides.x !== null" class="hm-guide x" :style="{ left: `calc(${guides.x} * var(--u))` }" />
        <div v-if="guides.y !== null" class="hm-guide y" :style="{ top: `calc(${guides.y} * var(--u))` }" />
      </div>
    </div>

    <div class="hm-tools">
      <div class="hm-tool" role="group" aria-label="Song">
        <b aria-hidden="true">Song</b>
        <div class="hm-covers">
          <button v-for="(s, i) in HOME_SONGS" :key="s.cover" type="button" :aria-pressed="song === i" :aria-label="s.title" @click="song = i">
            <img :src="s.cover" alt="" width="58" height="58">
          </button>
        </div>
        <div class="hm-chips hm-right">
          <button type="button" :disabled="!undo.length" @click="undoLast">Undo</button>
          <button type="button" :disabled="!touched" @click="reset">Put it back</button>
        </div>
      </div>
      <div class="hm-tool" role="group" aria-label="Look">
        <b aria-hidden="true">Look</b>
        <div class="hm-chips hm-slide">
          <button v-for="[look, label] in LOOKS" :key="look" type="button" :aria-pressed="on.has(look)" @click="toggle(look)">{{ label }}</button>
        </div>
      </div>
      <div class="hm-tool" role="group" aria-label="Font">
        <b aria-hidden="true">Font</b>
        <div class="hm-chips hm-slide">
          <button v-for="([name, weight], i) in FONTS" :key="name" type="button" :aria-pressed="font === i" :style="{ fontFamily: `'${name}'`, fontWeight: weight }" @click="font = i">{{ name }}</button>
          <span>and 59 more in the editor</span>
        </div>
      </div>
    </div>
  </div>
</template>
