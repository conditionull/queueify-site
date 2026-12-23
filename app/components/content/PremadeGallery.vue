<script setup lang="ts">
/*
 * The premades: one shown large, and the rest in a strip to scroll sideways.
 * The page's own table has the same names and descriptions, because search
 * and Copy page only read the markdown.
 */
import { PREMADES } from '~/data/premades'

const SHAPES = ['All', 'Banner', 'Panel', 'Portrait'] as const
const HINTS = {
  Banner: 'Wide and short, for the top or bottom of a scene',
  Panel: 'About twice as wide as it is tall, for a corner with room to spare',
  Portrait: 'Taller than wide, for the side of a scene',
}

const shape = ref<typeof SHAPES[number]>('All')
const shown = computed(() => PREMADES.filter(p => shape.value === 'All' || p.shape === shape.value))
// Shallow: a deep ref hands back a wrapper, which is never === the theme in the list.
const picked = shallowRef(PREMADES[0]!)
const at = computed(() => shown.value.indexOf(picked.value))

const strip = ref<HTMLElement | null>(null)

// Only the strip moves. scrollIntoView would drag the page along with it.
async function pick(theme: typeof PREMADES[number]) {
  picked.value = theme
  await nextTick()
  const row = strip.value
  const tile = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (!row || !tile) return
  row.scrollTo({
    left: tile.offsetLeft - (row.clientWidth - tile.offsetWidth) / 2,
    behavior: prefersCalm() ? 'auto' : 'smooth',
  })
}

function step(by: 1 | -1) {
  const list = shown.value
  pick(list[(at.value + by + list.length) % list.length]!)
}

function show(next: typeof SHAPES[number]) {
  shape.value = next
  pick(at.value < 0 ? shown.value[0]! : picked.value)
}

// A swipe on the large picture or its description. Mostly sideways, or it was the page scrolling.
let from: Touch | null = null
const touch = (event: TouchEvent) => { from = event.touches.length === 1 ? event.touches[0]! : null }
function lift(event: TouchEvent) {
  const to = event.changedTouches[0]
  if (!from || !to) return
  const x = to.clientX - from.clientX
  const y = to.clientY - from.clientY
  from = null
  if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) step(x < 0 ? 1 : -1)
}
</script>

<template>
  <div
    class="qd pg not-prose"
    role="group"
    aria-label="The premade themes"
    @keydown.left.exact.prevent="step(-1)"
    @keydown.right.exact.prevent="step(1)"
  >
    <div class="qd-chips">
      <button v-for="s in SHAPES" :key="s" type="button" :aria-pressed="shape === s" @click="show(s)">
        {{ s }}
      </button>
    </div>

    <div class="pg-view" @touchstart.passive="touch" @touchend.passive="lift">
      <div class="qd-stage pg-stage">
        <Transition name="pg">
          <img
            :key="picked.id"
            :class="{ 'pg-tall': picked.shape === 'Portrait' }"
            :src="homeImage(`p-${picked.id}`)"
            :alt="`The ${picked.name} theme`"
          >
        </Transition>
      </div>
      <button type="button" class="pg-arrow pg-back" aria-label="Previous theme" @click="step(-1)">
        <UIcon name="i-lucide-chevron-left" />
      </button>
      <button type="button" class="pg-arrow pg-next" aria-label="Next theme" @click="step(1)">
        <UIcon name="i-lucide-chevron-right" />
      </button>
      <div class="pg-about" aria-live="polite">
        <p><strong>{{ picked.name }}</strong> <span :title="HINTS[picked.shape]">{{ picked.shape }}, {{ picked.size }}</span></p>
        <p>{{ picked.about }}</p>
      </div>
    </div>

    <div ref="strip" class="pg-strip">
      <button
        v-for="theme in shown"
        :key="theme.id"
        type="button"
        :aria-pressed="theme === picked"
        @click="pick(theme)"
      >
        <span><img :src="homeImage(`p-${theme.id}`)" alt="" loading="lazy" draggable="false"></span>
        {{ theme.name }}
      </button>
    </div>
  </div>
</template>
