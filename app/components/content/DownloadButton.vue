<script setup lang="ts">
// The one button that gets somebody queueify: the right download for the
// computer they are on, straight from the latest GitHub release.
//
// The server cannot know the visitor's computer, so the page is first drawn
// with a plain "Download" that goes to the download page, and the button
// becomes "Download for Windows" (or Mac, or Linux) once the browser has said
// what it is. A phone, or anything unrecognized, keeps the plain one, and so
// does every visitor until the first release exists - the download page says
// why, where a direct link would only 404.
const props = withDefaults(defineProps<{
  size?: 'md' | 'lg' | 'xl'
  // A quiet "Other platforms" link under the button
  others?: boolean
}>(), { size: 'xl', others: false })

const platform = ref<Platform | null>(null)

onMounted(async () => {
  const [id, release] = await Promise.all([detectPlatform(), fetchLatestRelease()])
  platform.value = id && release !== null ? PLATFORMS[id] : null
})

const label = computed(() => platform.value ? `Download for ${platform.value.short}` : 'Download')
</script>

<template>
  <span class="qf-download">
    <UButton
      :to="platform ? platform.primary.url : '/download'"
      :icon="platform ? platform.icon : 'i-lucide-download'"
      :label="label"
      :size="props.size"
      color="neutral"
      variant="outline"
      class="qf-cta-primary"
      :external="Boolean(platform)"
    />
    <NuxtLink v-if="props.others" to="/download" class="qf-download-others">
      {{ platform ? 'Other platforms' : 'Windows, macOS, and Linux' }}
    </NuxtLink>
  </span>
</template>
