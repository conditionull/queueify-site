<script setup lang="ts">
// The download page. One big button for the computer you are on, every other
// download under it, and the one thing each system says the first time you
// open an app from the internet - so that warning is expected, not alarming.
//
// Files come from the latest GitHub release (see utils/downloads.ts). The
// version is asked of GitHub in the browser; before the first release exists
// the page says so and points at git, rather than offering links that 404.

useSeoMeta({
  title: 'Download',
  description: 'Download queueify for Windows, macOS, or Linux. Everything it needs is inside: no Node, no terminal, and updates are one click.',
})

const detected = ref<PlatformId | null>(null)
const release = ref<LatestRelease | null | 'unknown' | 'loading'>('loading')

// Each fills in as soon as it is known. The platform takes a moment; GitHub
// can take a second or two, and the card for this computer must not wait on it.
onMounted(() => {
  detectPlatform().then((platform) => { detected.value = platform })
  fetchLatestRelease().then((latest) => { release.value = latest })
})

const mine = computed(() => detected.value ? PLATFORMS[detected.value] : null)
const listed = computed(() => Object.values(PLATFORMS).filter(p => p.id !== detected.value))

// One row per file: Windows has two.
const rows = computed(() => listed.value.flatMap(platform => [
  { key: platform.primary.file, platform, file: platform.primary },
  ...(platform.alternate ? [{ key: platform.alternate.file, platform, file: platform.alternate }] : []),
]))

const size = (file: DownloadFile) => formatSize(known.value?.sizes?.[file.file])

// Joined here, not in the template: Vue drops a space that starts a v-if
// block, which ran the size into the sentence before it ("needed.40.2 MB.")
const sentenceWithSize = (file: DownloadFile) =>
  [`${file.note}.`, size(file) && `${size(file)}.`].filter(Boolean).join(' ')
const kindAndSize = (file: DownloadFile) => [kind(file), size(file)].filter(Boolean).join(' · ')

// What the file is, for its button. The platform is already the row's name.
function kind(file: DownloadFile) {
  if (file.file.endsWith('.exe')) return 'Installer'
  if (file.file.endsWith('.tar.gz')) return 'tar.gz'
  return 'Zip'
}

// The buttons to press past each system's warning, in order. The last is the
// one that opens it.
const CLICK_PATHS = [
  {
    name: 'Windows',
    icon: 'i-simple-icons-windows',
    dialog: 'Windows protected your PC',
    steps: ['More info', 'Run anyway'],
    after: '',
  },
  {
    name: 'macOS',
    icon: 'i-simple-icons-apple',
    dialog: 'Apple could not verify "Queueify"',
    steps: ['Done', 'System Settings', 'Privacy & Security', 'Open Anyway'],
    after: 'Then double-click Queueify again.',
  },
]
const noRelease = computed(() => release.value === null)
const known = computed(() => (release.value && typeof release.value === 'object') ? release.value : null)

const released = computed(() => known.value?.date
  ? new Date(known.value.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  : '')

const releasesUrl = `https://github.com/${REPO}/releases/latest`

// What to do once the file is downloaded, per system.
const STEPS: Record<PlatformId, string[]> = {
  'windows': [
    'Open Queueify-Setup.exe and click through. It installs for you only, so it never asks for an admin password',
    'Queueify starts at the end, and the setup page opens in your browser',
    'Next time, open Queueify from the Start menu or the desktop shortcut',
  ],
  'mac-arm64': [
    'Open the zip. A Queueify folder appears next to it - move it wherever you like, such as Documents',
    'Open the folder and double-click Queueify. A Terminal window opens, then the setup page in your browser',
    'Keep the Terminal window open while you stream. Closing it stops Queueify',
  ],
  'mac-x64': [],
  'linux': [
    'Unpack it where you want it to live: tar -xzf Queueify-linux-x64.tar.gz',
    'Start it from that folder: ./Queueify/start.sh',
    'The setup page opens in your browser. Keep the terminal running while you stream',
  ],
}
STEPS['mac-x64'] = STEPS['mac-arm64']
</script>

<template>
  <UContainer class="qf-dl">
    <header class="qf-dl-head">
      <h1 class="qf-headline qf-dl-title">Download queueify</h1>
      <p class="qf-dl-lead">
        Free, for Windows, macOS, and Linux. Everything it needs is inside: no Node, no terminal,
        no git. Updates are one click from the dashboard.
      </p>
      <Transition name="qf-dl-in">
      <p v-if="known" class="qf-dl-version">
        Version {{ known.version }}<span v-if="released"> · {{ released }}</span>
        · <a href="https://github.com/conditionull/queueify/blob/main/CHANGELOG.md" target="_blank" rel="noopener">What's new</a>
      </p>
      </Transition>
    </header>

    <UAlert
      v-if="noRelease"
      class="qf-dl-alert"
      color="warning"
      variant="subtle"
      icon="i-lucide-hourglass"
      title="The first download is on its way"
    >
      <template #description>
        queueify can't be downloaded as an app yet. Until it can, install it with git -
        <NuxtLink to="/getting-started/installation#install-with-git" class="underline">it takes four commands</NuxtLink>.
      </template>
    </UAlert>

    <!-- The one for this computer -->
    <Transition name="qf-dl-in">
    <section v-if="mine" class="qf-dl-mine" :class="{ 'is-off': noRelease }">
      <div class="qf-dl-mine-text">
        <span class="qf-chip">For this computer</span>
        <h2 class="qf-dl-mine-title">
          <UIcon :name="mine.icon" class="size-7" />
          {{ mine.name }}
        </h2>
        <ol class="qf-dl-steps">
          <li v-for="step in STEPS[mine.id]" :key="step">{{ step }}</li>
        </ol>
      </div>
      <div class="qf-dl-mine-actions">
        <div class="qf-dl-mine-buttons">
        <UButton
          :to="noRelease ? undefined : mine.primary.url"
          :disabled="noRelease"
          external
          size="xl"
          icon="i-lucide-download"
          :label="mine.id === 'windows' ? 'Download the installer' : `Download for ${mine.short}`"
          class="qf-cta-primary"
        />
        <UButton
          v-if="mine.alternate"
          :to="noRelease ? undefined : mine.alternate.url"
          :disabled="noRelease"
          external
          size="xl"
          color="neutral"
          variant="outline"
          class="qf-dl-alt-button"
        >
          <!-- Stacked under the main button on a phone, it needs the whole name -->
          <span class="sm:hidden">Download the {{ kind(mine.alternate).toLowerCase() }}</span>
          <span class="hidden sm:inline">{{ kind(mine.alternate) }}</span>
        </UButton>
        </div>
        <span class="qf-dl-note">
          {{ sentenceWithSize(mine.primary) }}
          <template v-if="mine.alternate"><br>The {{ kind(mine.alternate).toLowerCase() }} is {{ mine.alternate.note.replace(/^The /, 'the ').toLowerCase() }}.</template>
        </span>
      </div>
    </section>
    </Transition>

    <!-- Every other download, one row each -->
    <section class="qf-dl-section">
      <h2 class="qf-dl-h2">{{ mine ? 'Other platforms' : 'Pick your system' }}</h2>
      <ul class="qf-dl-list">
        <li v-for="row in rows" :key="row.key">
          <component
            :is="noRelease ? 'div' : 'a'"
            :href="noRelease ? undefined : row.file.url"
            class="qf-dl-row"
            :class="{ 'is-off': noRelease }"
          >
            <span class="qf-dl-row-icon"><UIcon :name="row.platform.icon" class="size-5" /></span>
            <span class="qf-dl-row-text">
              <span class="qf-dl-row-name">{{ row.platform.name }}</span>
              <span class="qf-dl-row-note">{{ row.file.note }}</span>
            </span>
            <span class="qf-dl-row-meta">
              {{ kindAndSize(row.file) }}
            </span>
            <span class="qf-dl-row-go" aria-hidden="true"><UIcon name="i-lucide-arrow-down" class="size-4" /></span>
          </component>
        </li>
      </ul>
    </section>

    <!-- The warning every unsigned app gets, expected in advance -->
    <section class="qf-dl-section qf-dl-warn">
      <div class="qf-dl-warn-head">
        <UIcon name="i-lucide-shield-alert" class="qf-dl-warn-icon size-6" />
        <div>
          <h2 class="qf-dl-h2">The first time you open it</h2>
          <p class="qf-dl-p">
            Windows and macOS warn you about apps that aren't from a company they know. queueify is
            open source, and you can
            <a href="https://github.com/conditionull/queueify" target="_blank" rel="noopener">read every line</a>.
            You only see this once.
          </p>
        </div>
      </div>

      <div class="qf-dl-paths">
        <div v-for="path in CLICK_PATHS" :key="path.name" class="qf-dl-path">
          <div class="qf-dl-path-os">
            <UIcon :name="path.icon" class="size-5" />
            {{ path.name }}
          </div>
          <div>
            <p class="qf-dl-path-when">When it says <strong>{{ path.dialog }}</strong>, click:</p>
            <ol class="qf-dl-clicks" :aria-label="`On ${path.name}, click in order`">
              <li v-for="(step, i) in path.steps" :key="step">
                <kbd class="qf-dl-click" :class="{ 'is-last': i === path.steps.length - 1 }">{{ step }}</kbd>
                <UIcon v-if="i < path.steps.length - 1" name="i-lucide-chevron-right" class="qf-dl-click-sep size-4" aria-hidden="true" />
              </li>
            </ol>
            <p v-if="path.after" class="qf-dl-path-after">{{ path.after }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- What to know afterwards -->
    <section class="qf-dl-section qf-dl-facts">
      <div class="qf-dl-fact">
        <span class="qf-tile"><UIcon name="i-lucide-refresh-cw" class="size-5" /></span>
        <h3 class="qf-dl-fact-title">Updating</h3>
        <p class="qf-dl-p">
          When a new version is out, the dashboard shows <strong>Update now</strong>. One click, and
          queueify restarts on the new version. If it can't start, the old one comes straight back.
        </p>
      </div>
      <div class="qf-dl-fact">
        <span class="qf-tile"><UIcon name="i-lucide-folder-heart" class="size-5" /></span>
        <h3 class="qf-dl-fact-title">Your data</h3>
        <p class="qf-dl-p">
          Logins, settings, themes, and stats live in the <code>data</code> folder inside Queueify.
          Updates never touch it, and a copy is kept from before each one. To move computers, copy
          that folder.
        </p>
      </div>
      <div class="qf-dl-fact">
        <span class="qf-tile"><UIcon name="i-simple-icons-git" class="size-5" /></span>
        <h3 class="qf-dl-fact-title">Prefer git?</h3>
        <p class="qf-dl-p">
          Cloning the repository works as it always has, with Node 20 or newer.
          <NuxtLink to="/getting-started/installation#install-with-git">Install with git</NuxtLink>.
        </p>
      </div>
    </section>

    <p class="qf-dl-foot">
      You need OBS and Spotify Premium.
      <a :href="releasesUrl" target="_blank" rel="noopener">All files and checksums</a>
      are on GitHub.
    </p>
  </UContainer>
</template>

<style scoped>
.qf-dl {
  max-width: 64rem;
  padding-block: 4rem 6rem;
}

.qf-dl-head {
  max-width: 40rem;
}

.qf-dl-title {
  font-size: clamp(2.5rem, 6vw, 3.5rem);
  line-height: 1.05;
}

.qf-dl-lead {
  margin-top: 1rem;
  font-size: 1.125rem;
  line-height: 1.65;
  color: var(--ui-text-muted);
  text-wrap: pretty;
}

.qf-dl-version {
  margin-top: 0.75rem;
  font-size: 0.875rem;
  color: var(--ui-text-dimmed);
}

.qf-dl-version a,
.qf-dl-p a,
.qf-dl-foot a {
  color: var(--ui-text-highlighted);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.qf-dl-alert {
  margin-top: 2rem;
}

.qf-dl-mine {
  display: grid;
  gap: 2rem;
  margin-top: 2.5rem;
  padding: 2rem;
  border: 1px solid var(--ui-border);
  border-radius: 1rem;
  background:
    radial-gradient(ellipse at 100% 0%, color-mix(in oklab, var(--queueify-green) 7%, transparent), transparent 55%),
    var(--ui-bg-elevated);
}

@media (min-width: 768px) {
  .qf-dl-mine {
    grid-template-columns: 1.3fr 1fr;
    align-items: center;
    padding: 2.5rem;
  }
}

.qf-dl-mine {
  transition: opacity 0.3s ease;
}

.qf-dl-mine.is-off {
  opacity: 0.6;
}

.qf-dl-mine-title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.75rem;
  font-size: 1.75rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ui-text-highlighted);
}

.qf-dl-steps {
  margin-top: 1rem;
  padding-left: 1.25rem;
  list-style: decimal;
  color: var(--ui-text-muted);
  line-height: 1.6;
}

.qf-dl-steps li + li {
  margin-top: 0.4rem;
}

.qf-dl-mine-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.6rem;
}

.qf-dl-note {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
}

/* Side by side, or on a phone one above the other at full width */
.qf-dl-mine-buttons {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  gap: 0.5rem;
}

.qf-dl-mine-buttons > * {
  justify-content: center;
}

@media (min-width: 640px) {
  .qf-dl-mine-buttons { flex-direction: row; align-self: flex-start; }
}

.qf-dl-section {
  margin-top: 3.5rem;
}

.qf-dl-h2 {
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ui-text-highlighted);
}

/* Other platforms: one list, a row per file, the whole row the link */
.qf-dl-list {
  margin-top: 1.25rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.875rem;
  overflow: hidden;
}

.qf-dl-list > li + li {
  border-top: 1px solid var(--ui-border);
}

.qf-dl-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.15rem 1rem;
  align-items: center;
  padding: 0.9rem 1.1rem;
  color: inherit;
  transition: background-color 0.15s ease;
}

a.qf-dl-row:hover,
a.qf-dl-row:focus-visible {
  background: var(--ui-bg-elevated);
}

a.qf-dl-row:focus-visible {
  outline: 2px solid var(--ui-text-highlighted);
  outline-offset: -2px;
}

.qf-dl-row.is-off {
  opacity: 0.55;
}

.qf-dl-row-icon {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border: 1px solid var(--ui-border);
  border-radius: 0.6rem;
  color: var(--ui-text-highlighted);
}

.qf-dl-row-name {
  display: block;
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

.qf-dl-row-note {
  display: block;
  font-size: 0.875rem;
  color: var(--ui-text-muted);
}

/* Type and size, then the arrow. On a phone they move under the note, and
   the icon and arrow span both lines */
.qf-dl-row-icon,
.qf-dl-row-go {
  grid-row: span 2;
}

.qf-dl-row-meta {
  grid-column: 2;
  grid-row: 2;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-muted);
  white-space: nowrap;
}

@media (min-width: 640px) {
  .qf-dl-row { grid-template-columns: auto 1fr auto auto; }
  .qf-dl-row-icon, .qf-dl-row-go { grid-row: auto; }
  .qf-dl-row-meta { grid-column: auto; grid-row: auto; }
}

.qf-dl-row-go {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border: 1px solid var(--ui-border-accented);
  border-radius: 999px;
  color: var(--ui-text-highlighted);
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

a.qf-dl-row:hover .qf-dl-row-go,
a.qf-dl-row:focus-visible .qf-dl-row-go {
  border-color: transparent;
  background: var(--ui-text-highlighted);
  color: var(--ui-bg);
}

/* The first time you open it: a plain panel, amber only in the icon, and the
   buttons to press written as the labels on them, in order */
.qf-dl-warn {
  --qf-amber: #b45309;
  padding: 1.25rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.875rem;
  background: var(--ui-bg-elevated);
}

@media (min-width: 640px) {
  .qf-dl-warn { padding: 2rem 2.25rem; }
}

/* Side by side from a tablet up; on a phone the icon sits above, so the
   heading keeps the full width */
.qf-dl-warn-head {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

@media (min-width: 640px) {
  .qf-dl-warn-head { flex-direction: row; gap: 1rem; align-items: flex-start; }
}

.qf-dl-warn-icon {
  flex: none;
  margin-top: 0.2rem;
  color: var(--qf-amber);
}

.qf-dl-paths {
  margin-top: 1.5rem;
}

.qf-dl-path {
  display: grid;
  gap: 0.5rem 1.5rem;
  padding-block: 1.25rem;
  border-top: 1px solid var(--ui-border);
}

.qf-dl-path:last-child {
  padding-bottom: 0;
}

@media (min-width: 640px) {
  .qf-dl-path { grid-template-columns: 8rem 1fr; }
}

.qf-dl-path-os {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: fit-content;
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

.qf-dl-path-when {
  color: var(--ui-text-muted);
}

.qf-dl-path-when strong {
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

.qf-dl-clicks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.75rem;
  list-style: none;
}

.qf-dl-clicks li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.qf-dl-click {
  padding: 0.25rem 0.6rem;
  border: 1px solid var(--ui-border-accented);
  border-bottom-width: 2px;
  border-radius: 0.4rem;
  background: var(--ui-bg);
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--ui-text-highlighted);
  white-space: nowrap;
}

/* The one that opens it: filled, in the same colours as the site's main
   button, the way it is the main button in the real dialog */
.qf-dl-click.is-last {
  border-color: transparent;
  background: var(--ui-text-highlighted);
  color: var(--ui-bg);
  font-weight: 600;
}

.qf-dl-click-sep {
  color: var(--ui-text-dimmed);
}

.qf-dl-path-after {
  margin-top: 0.75rem;
  font-size: 0.875rem;
  color: var(--ui-text-muted);
}

/* What to know afterwards: no boxes, it is reading, not choosing */
.qf-dl-facts {
  display: grid;
  gap: 2rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--ui-border);
}

@media (min-width: 900px) {
  .qf-dl-facts { grid-template-columns: repeat(3, 1fr); }
}

.qf-dl-fact-title {
  margin-top: 0.9rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

/* The card for this computer and the version line arrive after the page is
   drawn; they fade up into place rather than appearing all at once */
.qf-dl-in-enter-active {
  transition: opacity 0.45s ease, transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.qf-dl-in-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .qf-dl-in-enter-active { transition: opacity 0.2s ease; }
  .qf-dl-in-enter-from { transform: none; }
}

.qf-dl-p {
  margin-top: 0.5rem;
  line-height: 1.65;
  color: var(--ui-text-muted);
  text-wrap: pretty;
}

.qf-dl-p strong {
  color: var(--ui-text-highlighted);
  font-weight: 600;
}

.qf-dl-foot {
  margin-top: 3.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--ui-border);
  font-size: 0.875rem;
  color: var(--ui-text-dimmed);
}
</style>
