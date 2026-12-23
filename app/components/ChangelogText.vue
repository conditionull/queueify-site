<script setup lang="ts">
// One line of the changelog, in the same bold, code, and links as the docs.
// Built from parts rather than v-html, so nothing in the file can be markup.
import { ProseA, ProseCode, ProseStrong } from '#components'

const props = defineProps<{ text: string }>()

const render = (text: string): (VNode | string)[] => parseInline(text).map((part) => {
  if (part.type === 'strong') return h(ProseStrong, null, () => render(part.text))
  if (part.type === 'code') return h(ProseCode, null, () => part.text)
  if (part.type === 'link') return h(ProseA, { href: part.href, target: '_blank' }, () => part.text)
  return part.text
})

const Text = () => render(props.text)
</script>

<template>
  <Text />
</template>
