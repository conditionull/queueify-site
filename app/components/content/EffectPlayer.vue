<script setup lang="ts">
// Every reward effect on a sample widget, and a milestone. Drawn by the bot's
// own effects.js, so it is what plays on stream.
const SONG = HOME_SONGS[3]!
const kind = ref(0)
const picked = ref('')
const palette = ref('album')
const failed = ref(false)
const stage = ref<HTMLElement | null>(null)
const widget = ref<HTMLElement | null>(null)
const colors = { vibrant: SONG.vivid, light: '#fff3d0', dark: SONG.panel }
let gone = false

async function run(draw: (fx: any) => void) {
  try {
    const fx = await fxLoaded()
    failed.value = false
    if (gone || !stage.value || !widget.value) return
    fx.stop()
    draw(fx)
  }
  catch {
    failed.value = true
  }
}

function play(name = picked.value) {
  picked.value = name
  run(fx => fx.play(name, { host: stage.value, target: widget.value, colors, power: 2, style: { colors: palette.value } }))
}

function milestone() {
  picked.value = 'milestone'
  run((fx) => {
    const shown = fx.milestone({ number: 100, name: 'olticul' }, { host: stage.value, target: widget.value, colors, seconds: 3.5 })
    setTimeout(() => {
      if (!gone && picked.value === 'milestone') fx.play('stars', { host: stage.value, from: shown.origin, target: widget.value, colors, power: 3, style: { colors: palette.value } })
    }, 160)
  })
}

const replay = () => { if (picked.value === 'milestone') milestone(); else play(picked.value || 'sparkles') }
const color = (name: string) => { palette.value = name; replay() }

let shown = false
whileSeen(stage, (seen) => {
  if (!seen || shown) return
  shown = true
  if (!prefersCalm() && !picked.value) setTimeout(() => { if (!gone && !picked.value) play('sparkles') }, 500)
}, 0.6)
onBeforeUnmount(() => {
  gone = true
  ;(window as any).QueueifyFx?.stop()
})
</script>

<template>
  <figure class="qd">
    <div class="qd-stage qd-fx">
      <div
        ref="stage"
        class="qd-fx-host"
        role="img"
        aria-label="A sample widget playing the effect you pick"
      >
        <div
          ref="widget"
          class="qd-widget"
        >
          <img
            class="qd-widget-cover"
            :src="SONG.cover"
            alt=""
          >
          <div>
            <div class="qd-widget-title title-wrapper">
              {{ SONG.title }}
            </div>
            <div class="qd-widget-artist">
              Requested by olticul
            </div>
            <div class="qd-widget-bar">
              <i />
            </div>
          </div>
        </div>
      </div>
    </div>
    <p
      v-if="failed"
      class="qd-failed"
      role="status"
    >
      The effects didn’t load. Check your connection and press one again.
    </p>
    <div class="qd-top">
      <div
        class="qd-picks"
        role="group"
        aria-label="Kind of effect"
      >
        <button
          v-for="(group, i) in FX_GROUPS"
          :key="group.name"
          type="button"
          :aria-pressed="kind === i"
          @click="kind = i"
        >
          {{ group.label }}
        </button>
      </div>
      <button
        type="button"
        class="qd-solid"
        @click="milestone"
      >
        Play a 100th request
      </button>
    </div>
    <div class="qd-chips qd-fx-chips">
      <button
        v-for="name in FX_GROUPS[kind]!.effects"
        :key="name"
        type="button"
        :aria-pressed="picked === name"
        @click="play(name)"
      >
        {{ FX_LABELS[name] }}
      </button>
    </div>
    <div
      class="qd-colors"
      role="group"
      aria-label="Colors"
    >
      <button
        v-for="choice in FX_PALETTES"
        :key="choice.name"
        type="button"
        :aria-pressed="palette === choice.name"
        @click="color(choice.name)"
      >
        <i :style="{ background: choice.swatch }" />{{ choice.label }}
      </button>
    </div>
  </figure>
</template>
