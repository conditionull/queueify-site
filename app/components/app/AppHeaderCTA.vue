<script setup lang="ts">
// Docus leaves this slot of the header empty for a site to fill. A plain way
// into the docs from every page, the way Vite has "Guide" in its top bar -
// until now the only route in was the landing page's buttons or the search.
const route = useRoute()

// Any page but the landing page and the download page is in the docs
const inDocs = computed(() => route.path !== '/' && route.path !== '/download')
</script>

<template>
  <!-- Solid in the text color, like the main buttons on the pages -->
  <NuxtLink
    to="/download"
    class="qf-nav-download hidden sm:inline-flex"
    :class="{ 'is-here': route.path === '/download' }"
  >
    <UIcon name="i-lucide-download" class="size-4" aria-hidden="true" />
    Download
  </NuxtLink>
  <UButton
    to="/getting-started/introduction"
    icon="i-lucide-book-open"
    label="Docs"
    color="neutral"
    variant="ghost"
    :active="inDocs"
    active-color="primary"
    active-variant="soft"
    class="hidden sm:inline-flex"
  />
</template>
