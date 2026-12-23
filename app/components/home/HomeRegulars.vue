<script setup lang="ts">
/*
 * A viewer's hundred songs. The effects are the bot's own, from the copy in
 * public/fx (see pages/fx.vue), so what plays here is what plays on stream.
 */
const BIG = [10, 25, 50, 100]
const PICKS = ['hearts', 'fireworks', 'lightning', 'petals', 'jelly']
const COLORS = { vibrant: '#f6e0a8', light: '#fff4d6', dark: '#241436' }
const NAME = 'sadrobotsdontcry'

const count = ref(24)
const picked = ref<string | null>(null)
const show = ref<HTMLElement | null>(null)
const host = ref<HTMLElement | null>(null)

const big = (word: string) => word[0]!.toUpperCase() + word.slice(1)
const nth = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th')
const tier = (n: number): [string, number] | null => (n >= 100 ? ['embers', 3] : n >= 50 ? ['stars', 2] : n >= 10 ? ['sparkles', 1] : null)

const says = computed(() => {
  if (picked.value) return `A sub picked ${big(picked.value)}, so every song they ask for starts with it.`
  const effect = tier(count.value)
  if (!effect) return `Their ${nth(count.value)} song starts like any other. The first effect comes at 10.`
  if (BIG.includes(count.value)) return `Their ${nth(count.value)} song. The widget steps aside for them, then it starts with ${big(effect[0])}.`
  return `Their ${nth(count.value)} song starts with ${big(effect[0])}.`
})

let loading: Promise<any> | null = null
function effects() {
  loading ??= new Promise((resolve) => {
    if ((window as any).QueueifyFx) return resolve((window as any).QueueifyFx)
    const script = document.createElement('script')
    script.src = '/fx/effects.js'
    script.onload = () => resolve((window as any).QueueifyFx)
    script.onerror = () => { loading = null; resolve(null) }
    document.head.append(script)
  })
  return loading
}
// Fetched just before it's needed: it's a big file, far down the page.
whileSeen(show, (seen) => { if (seen) effects() }, 0)

let run = 0
async function start(effect: [string, number] | null, milestone: number | null = null) {
  const mine = ++run
  const fx = await effects()
  const target = show.value?.querySelector<HTMLElement>('.hm-w')
  if (!fx || !target || !host.value || mine !== run) return
  fx.stop()
  host.value.replaceChildren()
  target.getAnimations().forEach(animation => animation.cancel())
  if (!effect) return

  let origin
  if (milestone) {
    const shown = fx.milestone({ number: milestone, name: NAME }, { host: host.value, target, colors: COLORS, font: '\'Familjen Grotesk\', sans-serif', seconds: 3 })
    await pause(160)
    if (mine !== run) return
    origin = shown?.origin
  }
  fx.play(effect[0], { host: host.value, target, colors: COLORS, power: effect[1], from: origin })
}
const reach = (n: number) => {
  picked.value = null
  count.value = n
  start(tier(n), BIG.includes(n) ? n : null)
}
const pick = (effect: string) => {
  picked.value = effect
  start([effect, 2])
}
onBeforeUnmount(() => {
  run += 1
  ;(window as any).QueueifyFx?.stop()
})
</script>

<template>
  <section id="regulars" class="hm-tint">
    <div class="hm-in">
      <h2>Regulars get their moment</h2>
      <p class="hm-sub">
        The more songs a viewer has requested, the bigger their songs start. There’s nothing to set up. Drag the
        number. <NuxtLink to="/dashboard/viewer-rewards">How rewards work</NuxtLink>
      </p>
      <div class="hm-moment">
        <div>
          <p class="hm-count">{{ count }}</p>
          <p class="hm-says" aria-live="polite">{{ says }}</p>
          <input
            :value="count" type="range" min="1" max="100" aria-label="How many songs they have requested"
            :style="{ '--at': `${(count - 1) / 0.99}%` }"
            @input="picked = null; count = +($event.target as HTMLInputElement).value"
            @change="reach(+($event.target as HTMLInputElement).value)"
          >
          <div class="hm-row">
            <button v-for="n in BIG" :key="n" type="button" class="hm-soft" @click="reach(n)">{{ nth(n) }}</button>
          </div>
          <p class="hm-subs">Subs choose theirs from 48, with !fx.</p>
          <div class="hm-row hm-slide">
            <button v-for="effect in PICKS" :key="effect" type="button" class="hm-soft" :aria-pressed="picked === effect" @click="pick(effect)">{{ big(effect) }}</button>
          </div>
        </div>
        <div ref="show" class="hm-show">
          <img :src="homeImage('w-grimoire')" alt="" loading="lazy">
          <div ref="host" class="fx" />
          <HomeWidget :song="HOME_SONGS[3]!" :who="NAME" />
        </div>
      </div>
    </div>
  </section>
</template>
