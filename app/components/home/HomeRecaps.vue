<script setup lang="ts">
// Three slides each and no more: the rest is for people to find in their own.
const SETS = {
  year: { label: 'Chat’s year', slides: ['cover', 'minutes', 'top-songs'] },
  viewer: { label: 'One viewer’s year', slides: ['cover', 'first-request', 'top-songs'] },
  month: { label: 'Chat’s month', slides: ['cover', 'top-songs', 'top-artists'] },
}
type SetName = keyof typeof SETS

// The one picked, and the one on show: they differ while its pictures load.
const picked = ref<SetName>('year')
const set = ref<SetName>('year')
const at = ref(0)
const auto = ref(true)
const reel = ref<HTMLElement | null>(null)
const slides = computed(() => SETS[set.value].slides)

const turn = (by: number) => { at.value = (at.value + by + slides.value.length) % slides.value.length }
const byHand = (by: number) => {
  auto.value = false
  turn(by)
}

// A picture that did not arrive gets two more tries.
async function arrive(img: HTMLImageElement) {
  for (let tries = 0; tries < 3; tries++) {
    // One still waiting to be scrolled to would never load.
    img.loading = 'eager'
    if (tries) {
      await pause(400 * tries)
      const { src } = img
      img.src = ''
      img.src = src
    }
    if (await img.decode().then(() => true, () => false)) return true
  }
  return false
}

// The slides on show stay until the next ones can take their place, or a slow
// connection would show empty cards.
const open = async (name: SetName) => {
  picked.value = name
  const pictures = [...reel.value!.querySelectorAll<HTMLImageElement>(`[data-set="${name}"]`)]
  const all = (await Promise.all(pictures.map(arrive))).every(Boolean)
  if (picked.value !== name) return
  if (!all) {
    picked.value = set.value
    return
  }
  set.value = name
  at.value = 0
}

// How many places a slide is from the one in front, going round the short way.
function away(i: number) {
  const total = slides.value.length
  const half = Math.floor((total - 1) / 2)
  return (i - at.value + half + total) % total - half
}
function pose(name: string, i: number) {
  if (name !== set.value) return { transform: 'none', opacity: 0, zIndex: 0, pointerEvents: 'none' as const, transition: 'none' }
  const d = away(i)
  const far = Math.abs(d)
  return {
    transform: `translateX(${Math.sign(d) * (far ? 93.5 + (far - 1) * 35 : 0)}%) scale(${far ? 0.82 : 1})`,
    opacity: far > 1 ? 0 : 1,
    filter: far ? 'brightness(.7)' : 'none',
    zIndex: 9 - far,
    pointerEvents: far > 1 ? 'none' as const : 'auto' as const,
  }
}

let near = false
let over = false
let timer: ReturnType<typeof setInterval> | undefined
whileSeen(reel, (seen) => { near = seen })
onMounted(() => {
  if (prefersCalm()) auto.value = false
  timer = setInterval(() => { if (auto.value && near && !over && !document.hidden) turn(1) }, 3200)
})
onBeforeUnmount(() => clearInterval(timer))

// A swipe turns the slide. Up and down still scrolls the page.
let from: number | null = null
const press = (event: PointerEvent) => { from = event.clientX }
const release = (event: PointerEvent) => {
  if (from === null) return
  const moved = event.clientX - from
  from = null
  if (Math.abs(moved) > 36) byHand(moved < 0 ? 1 : -1)
  else {
    const slide = (event.target as HTMLElement).closest<HTMLElement>('[data-slide]')
    if (slide && +slide.dataset.slide! !== at.value) byHand(away(+slide.dataset.slide!))
  }
}
</script>

<template>
  <section id="recaps" class="hm-tint hm-recap">
    <div class="hm-in">
      <div>
        <h2>A recap worth posting</h2>
        <p class="hm-sub">
          Every month, chat’s top songs and artists. At the end of the year, one for the channel and one for every
          viewer who requested. Save any slide as a picture. These are the first few slides, and the rest is a surprise.
          <NuxtLink to="/dashboard/recaps">How recaps work</NuxtLink>
        </p>
        <div class="hm-row hm-slide" role="group" aria-label="Which recap">
          <button v-for="(s, name) in SETS" :key="name" type="button" class="hm-soft" :aria-pressed="picked === name" @click="open(name)">{{ s.label }}</button>
        </div>
        <div class="hm-ticks" aria-hidden="true"><i v-for="(s, i) in slides" :key="s" :class="{ on: i <= at }" /></div>
        <div class="hm-row">
          <button type="button" class="hm-soft" @click="byHand(-1)">Back</button>
          <button type="button" class="hm-soft" @click="byHand(1)">Next</button>
          <button type="button" class="hm-soft" @click="auto = !auto">{{ auto ? 'Pause' : 'Play' }}</button>
        </div>
      </div>
      <div ref="reel" class="hm-reel" @pointerenter="over = true" @pointerleave="over = false" @pointerdown="press" @pointerup="release" @pointercancel="from = null">
        <template v-for="(one, name) in SETS" :key="name">
          <img
            v-for="(s, i) in one.slides" :key="s" :src="homeImage(`recap-${name}-${s}`)" :data-set="name" :data-slide="i" :style="pose(name, i)"
            :alt="name === set && away(i) === 0 ? `${one.label}, slide ${i + 1}` : ''" width="555" height="988" loading="lazy" draggable="false"
          >
        </template>
      </div>
    </div>
  </section>
</template>
