<script setup lang="ts">
const STEPS = [
  ['Start with a blank canvas', 'Or with any of the 18 premades. Pick its size, shape, and color.'],
  ['Put the song on it', 'The cover, title, artist, and a progress bar. Drag each one, and it snaps into line.'],
  ['Let the album pick the colors', 'Then they change with every song.'],
  ['Break out of the box', 'Round the cover, put a card behind it, and let it hang off the edge.'],
  ['Choose the type', '64 fonts, and your own words for what’s playing and who asked.'],
  ['Put it on stream', 'Save it, and it’s in OBS right away. Nothing to restart.'],
]
const step = ref(0)
const bench = ref<HTMLElement | null>(null)

// Builds itself once when it's first seen, until somebody picks a step.
let mine = true
whileSeen(bench, async (seen) => {
  if (!seen || !mine || step.value > 0 || prefersCalm()) return
  for (let next = 1; next < STEPS.length; next += 1) {
    await pause(1300)
    if (!mine || step.value !== next - 1) return
    step.value = next
  }
})
const pick = (i: number) => {
  mine = false
  step.value = i
}
onBeforeUnmount(() => { mine = false })
</script>

<template>
  <section id="build" class="hm-in hm-build">
    <h2>Design one yourself</h2>
    <p class="hm-sub">This is Vinyl, one of the premades, made from nothing in six steps.</p>
    <div class="hm-make">
      <ol>
        <li v-for="([name, text], i) in STEPS" :key="name">
          <button type="button" :aria-current="step === i ? 'step' : undefined" @click="pick(i)">
            {{ name }}<span><span>{{ text }}</span></span>
          </button>
        </li>
      </ol>
      <!-- On a phone: one step at a time under the picture -->
      <div class="hm-steps">
        <button v-for="([name], i) in STEPS" :key="name" type="button" :class="{ on: i <= step }" :aria-label="name" :aria-current="step === i ? 'step' : undefined" @click="pick(i)" />
        <button type="button" class="hm-soft" @click="pick((step + 1) % STEPS.length)">{{ step === STEPS.length - 1 ? 'Again' : 'Next' }}</button>
      </div>
      <div ref="bench" class="hm-bench" :class="{ out: step === 5 }">
        <img class="bg" :src="homeImage('w-vinyl')" alt="" loading="lazy">
        <div class="fig">
          <img v-for="n in 5" :key="n" :src="homeImage(`step-${n}`)" :class="{ on: n - 1 === Math.min(step, 4) }" :alt="n === 5 ? 'The finished Vinyl theme' : ''" width="1100" height="416" loading="lazy">
        </div>
      </div>
    </div>
    <div class="hm-split hm-real">
      <img :src="homeImage('w-site-theme-editor')" width="1600" height="788" loading="lazy" alt="The theme editor, with its parts on the right and tips under the preview">
      <div>
        <h3>The real thing</h3>
        <p>
          It opens in your browser and saves to your computer. See your theme on a long title, a bright cover, and a
          dark one before chat does.
        </p>
        <p>Stuck? Ask its Help how to do something, and it opens the right setting.</p>
      </div>
    </div>
  </section>
</template>
