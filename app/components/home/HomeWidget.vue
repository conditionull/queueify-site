<script setup lang="ts">
// A small widget, for the places that need one that isn't a theme's picture.
defineProps<{ song: HomeSkin, who: string }>()
</script>

<template>
  <div class="hm-w" :style="{ '--panel': song.panel, '--vivid': song.vivid }">
    <img :src="song.cover" alt="" width="124" height="124">
    <div>
      <strong>{{ song.title }}</strong>
      <small>requested by {{ who }}</small>
      <i />
    </div>
  </div>
</template>
