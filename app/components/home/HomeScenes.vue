<script setup lang="ts">
// Each OBS scene with the theme that goes with it: the theme's picture, and
// how wide it sits on the scene, in hundredths of it.
const SCENES = [
  { name: 'Just chatting', world: 'vinyl', theme: 'pocket', width: 36.6, ratio: 427 / 1100 },
  { name: 'Gameplay', world: 'blocky', theme: 'minimal', width: 32.8, ratio: 80 / 828 },
  { name: 'Late night', world: 'grimoire', theme: 'aurora', width: 41, ratio: 362 / 1100 },
  { name: 'Be right back', world: 'frostbite', theme: 'stacked', width: 18.3, ratio: 800 / 600 },
]
const scene = ref(0)
const corner = ref<'tr' | 'bc'>('tr')

// Only plays while it can be seen. By itself, unless motion is turned down or
// the visitor paused it; a browser can refuse, and then the button is there.
const video = ref<HTMLVideoElement | null>(null)
const playing = ref(false)
let wanted: boolean | null = null
whileSeen(video, (seen) => {
  if (seen && (wanted ?? !prefersCalm())) video.value?.play().catch(() => {})
  else video.value?.pause()
}, 0.25)
function toggle() {
  wanted = video.value!.paused
  if (wanted) video.value!.play().catch(() => {})
  else video.value!.pause()
}
</script>

<template>
  <section id="scenes" class="hm-tint">
    <div class="hm-in">
      <h2>Every scene gets its own look</h2>
      <p class="hm-sub">
        Give each OBS scene a theme, and the widget changes when you cut to it. The source is resized to fit, so
        nothing stretches. <NuxtLink to="/obs/scene-themes">How scene themes work</NuxtLink>
      </p>
      <div class="hm-cut">
        <div class="hm-row hm-slide" role="group" aria-label="Pick a scene">
          <button v-for="(s, i) in SCENES" :key="s.name" type="button" class="hm-soft" :aria-pressed="scene === i" @click="scene = i">{{ s.name }}</button>
        </div>
        <div class="hm-row" role="group" aria-label="Move the widget from chat">
          <span>Mods can move it from chat, too</span>
          <button v-for="c in (['tr', 'bc'] as const)" :key="c" type="button" class="hm-soft" :aria-pressed="corner === c" @click="corner = c">!{{ c }}</button>
        </div>
      </div>
      <div class="hm-scene" :class="corner">
        <div v-for="(s, i) in SCENES" :key="s.name" :class="{ on: scene === i }" :aria-hidden="scene !== i || undefined">
          <img :src="homeImage(`w-${s.world}`)" :alt="`The ${s.name} scene`" loading="lazy">
          <img class="hm-moves" :src="homeImage(`p-${s.theme}`)" alt="" :style="{ '--w': s.width, '--r': s.ratio }">
        </div>
      </div>
      <div class="hm-split hm-clip">
        <div>
          <h3>On a real stream</h3>
          <p>
            The widget over gameplay, with a theme someone built in the editor. It’s playing the song’s Spotify
            Canvas, the short looping clip many songs come with.
          </p>
        </div>
        <div class="hm-video">
          <video ref="video" muted loop playsinline preload="none" poster="/videos/widget-demo-poster.jpg" width="1081" height="608" aria-label="The widget over gameplay, changing songs" @play="playing = true" @pause="playing = false" @click="toggle">
            <source src="/videos/widget-on-stream.webm" type="video/webm">
            <source src="/videos/widget-demo.mp4" type="video/mp4">
          </video>
          <button type="button" :aria-label="playing ? 'Pause the clip' : 'Play the clip'" @click="toggle">
            <UIcon :name="playing ? 'i-lucide-pause' : 'i-lucide-play'" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
