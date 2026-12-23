<script setup lang="ts">
/*
 * The premades, drifting past in two rows. Each row stops on its own when
 * it is pointed at, held, or focused, and the other one carries on.
 */

// As big as fits: tall themes by height, wide ones by width, and about the
// same area each, so none of them shouts.
function size({ w, h }: HomeTheme) {
  const ratio = w / h
  const width = Math.round(Math.min(430, Math.sqrt(47000 * ratio), 236 * ratio))
  return { width, height: Math.round(width / ratio) }
}

// Slows to a stop and picks up again, rather than freezing mid-step.
const EASE_MS = 420
const easing = new WeakMap<Element, number>()
function drift(event: Event, speed: 0 | 1) {
  const row = (event.currentTarget as HTMLElement).querySelector('ul')!
  const animation = row.getAnimations()[0]
  if (!animation) return
  const from = animation.playbackRate
  const started = performance.now()
  cancelAnimationFrame(easing.get(row) ?? 0)
  const step = (time: number) => {
    const done = Math.min(1, Math.max(0, (time - started) / EASE_MS))
    animation.playbackRate = from + (speed - from) * (1 - (1 - done) ** 2)
    if (done < 1) easing.set(row, requestAnimationFrame(step))
  }
  easing.set(row, requestAnimationFrame(step))
}
// Leaving with the pointer does not restart a row the keyboard is stopping.
const leave = (event: Event) => { if (!(event.currentTarget as HTMLElement).matches(':focus-visible')) drift(event, 1) }
</script>

<template>
  <section id="themes" class="hm-themes">
    <div class="hm-in hm-split">
      <h2>Or start from one of these</h2>
      <p>
        18 premade themes to change however you like. Three of them are built in, so there’s always one that works:
        <span class="hm-nb">!theme default</span>, <span class="hm-nb">!theme minimal</span>, and
        <span class="hm-nb">!theme swag</span>. <NuxtLink to="/themes/premade-themes">See all 18</NuxtLink>
      </p>
    </div>
    <div
      v-for="(row, r) in HOME_THEMES" :key="r" class="hm-shelf" :class="{ back: r === 1 }"
      tabindex="0" role="group" :aria-label="`Premade themes, row ${r + 1} of 2, moving. Focus it to stop it`"
      @pointerenter="drift($event, 0)" @pointerleave="leave" @pointercancel="leave"
      @focus="drift($event, 0)" @blur="drift($event, 1)"
    >
      <ul>
        <template v-for="copy in 2" :key="copy">
          <li v-for="t in row" :key="t.id" :aria-hidden="copy === 2 || undefined">
            <span><img :src="homeImage(`p-${t.id}`)" v-bind="size(t)" :alt="copy === 1 ? `The ${t.label} theme` : ''" decoding="async" fetchpriority="low"></span>
            {{ t.label }}
          </li>
        </template>
      </ul>
    </div>
  </section>
</template>
