<script setup lang="ts">
// The changelog, in the docs layout. content/7.changelog.md puts it in the
// sidebar, the search, and the sitemap; this page draws it.
//
// The bot is released without the site being deployed, so what was built into
// the page can be a version behind. The browser reads the file again to catch
// up, and keeps the built-in copy if GitHub can't be reached.
import type { DocsCollectionItem } from '@nuxt/content'

definePageMeta({ layout: 'docs' })

const [{ data: page }, { data: markdown }] = await Promise.all([
  useAsyncData('changelog-page', () => queryCollection('docs').path('/changelog').first()),
  useAsyncData('changelog', () => fetchChangelog()),
])

onMounted(async () => {
  try {
    markdown.value = await fetchChangelog()
  }
  catch {
    // Offline: the copy built into the page stays.
  }
})

const releases = computed(() => parseChangelog(markdown.value ?? ''))

const title = page.value?.title
const description = page.value?.description

useSeo({ title, description, type: 'article' })
defineOgImage('Docs', { title, description })
addPrerenderPath('/raw/changelog.md')

// "On this page" lists the versions. It reads them off a content page.
const toc = computed(() => ({
  body: { toc: { links: releases.value.map(r => ({ id: r.id, depth: 2, text: r.version })) } },
}) as unknown as DocsCollectionItem)
</script>

<template>
  <UPage>
    <UPageHeader :title="title" :description="description" />

    <UPageBody>
      <section v-for="release in releases" :key="release.id">
        <ProseH2 :id="release.id">
          {{ release.version }}
          <span v-if="release.date" class="qf-log-date">{{ release.date }}</span>
        </ProseH2>

        <template v-for="group in release.groups" :key="group.name">
          <ProseH3 v-if="group.name">{{ group.name }}</ProseH3>
          <ProseUl>
            <ProseLi v-for="entry in group.entries" :key="entry.text">
              <ChangelogText :text="entry.text" />
              <ProseUl v-if="entry.children.length">
                <ProseLi v-for="child in entry.children" :key="child">
                  <ChangelogText :text="child" />
                </ProseLi>
              </ProseUl>
            </ProseLi>
          </ProseUl>
        </template>
      </section>

      <p v-if="!releases.length">
        The changelog couldn't be loaded.
        <ProseA href="https://github.com/conditionull/queueify/blob/main/CHANGELOG.md" target="_blank">Read it on GitHub</ProseA>.
      </p>
    </UPageBody>

    <template #right>
      <DocsAsideRight :page="toc" />
    </template>
  </UPage>
</template>

<style scoped>
.qf-log-date {
  margin-left: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--ui-text-dimmed);
}
</style>
