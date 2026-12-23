<script setup lang="ts">
// Narrows the command tables in its slot. The tables stay ordinary markdown,
// so the site's search, "Copy page", and a browser without scripts all still
// have every command.
const WHO = ['All', 'Everyone', 'Subs', 'Mods'] as const

const root = ref<HTMLElement | null>(null)
const words = ref('')
const who = ref<(typeof WHO)[number]>('All')
const found = ref(-1)

function narrow() {
  const body = root.value
  if (!body) return
  const wanted = words.value.toLowerCase().split(/\s+/).filter(Boolean)
  const all = !wanted.length && who.value === 'All'
  // Each heading, and whether anything under it is left to show
  let h2: { el: HTMLElement, shown: boolean } | undefined
  let h3: { el: HTMLElement, shown: boolean } | undefined
  const heads: { el: HTMLElement, shown: boolean }[] = []
  let count = 0

  for (const el of [...body.children] as HTMLElement[]) {
    if (el.tagName === 'H2') {
      h2 = { el, shown: false }
      h3 = undefined
      heads.push(h2)
    }
    else if (el.tagName === 'H3') {
      h3 = { el, shown: false }
      heads.push(h3)
    }
    else {
      const rows = [...el.querySelectorAll<HTMLElement>('tbody tr')]
      let shown = 0
      for (const row of rows) {
        const text = row.textContent!.toLowerCase()
        const mods = h2?.el.id === 'mods-only'
        const audience = mods ? 'Mods' : text.includes('subs only') ? 'Subs' : 'Everyone'
        const fits = (who.value === 'All' || who.value === audience) && wanted.every(word => text.includes(word))
        row.hidden = !fits
        if (fits) shown += 1
      }
      el.hidden = Boolean(rows.length) && !shown
      count += shown
      if (shown && h2) h2.shown = true
      if (shown && h3) h3.shown = true
    }
  }
  for (const head of heads) head.el.hidden = !head.shown
  found.value = all ? -1 : count
}

watch([words, who], narrow)
</script>

<template>
  <div class="qd-finder">
    <div class="qd-finder-bar">
      <label class="qd-search">
        <UIcon name="i-lucide-search" />
        <input
          v-model="words"
          type="search"
          placeholder="Find a command"
          aria-label="Find a command"
          @keydown.esc="words = ''"
        >
      </label>
      <div
        class="qd-picks"
        role="group"
        aria-label="Who can use it"
      >
        <button
          v-for="name in WHO"
          :key="name"
          type="button"
          :aria-pressed="who === name"
          @click="who = name"
        >
          {{ name }}
        </button>
      </div>
    </div>
    <p
      class="qd-found"
      role="status"
    >
      {{ found < 0 ? '' : found === 0 ? 'No command matches that.' : `${found} ${found === 1 ? 'command' : 'commands'}` }}
    </p>
    <div ref="root">
      <slot />
    </div>
  </div>
</template>
