<script setup lang="ts">
// Every premade theme as a picture and a name, grouped by shape. The picker
// in the editor is where the details live; this page is for browsing.
const groups = [
  {
    'name': 'Banner',
    'blurb': 'Wide and short, for the top or bottom of a scene.',
    'themes': [
      {
        'name': 'Default',
        'src': '/img/premades/default.png',
        'width': 728,
        'height': 208
      },
      {
        'name': 'Minimal',
        'src': '/img/premades/minimal.png',
        'width': 462,
        'height': 88
      },
      {
        'name': 'Swag',
        'src': '/img/premades/swag.png',
        'width': 728,
        'height': 213
      },
      {
        'name': 'Spiffy',
        'src': '/img/premades/spiffy.png',
        'width': 748,
        'height': 121
      },
      {
        'name': 'Detached Wide',
        'src': '/img/premades/detached-wide.png',
        'width': 668,
        'height': 248
      },
      {
        'name': 'Dynamic Island',
        'src': '/img/premades/dynamic-island.png',
        'width': 468,
        'height': 206
      },
      {
        'name': 'Cyberpunk',
        'src': '/img/premades/cyberpunk.png',
        'width': 778,
        'height': 188
      },
      {
        'name': 'Pocket',
        'src': '/img/premades/pocket.png',
        'width': 728,
        'height': 312
      },
      {
        'name': 'Vinyl',
        'src': '/img/premades/vinyl.png',
        'width': 588,
        'height': 252
      },
      {
        'name': 'Blocky',
        'src': '/img/premades/blocky.png',
        'width': 688,
        'height': 248
      },
      {
        'name': 'Broadcast',
        'src': '/img/premades/broadcast.png',
        'width': 808,
        'height': 200
      },
      {
        'name': 'Aurora',
        'src': '/img/premades/aurora.png',
        'width': 728,
        'height': 272
      },
      {
        'name': 'Grimoire',
        'src': '/img/premades/grimoire.png',
        'width': 728,
        'height': 288
      }
    ]
  },
  {
    'name': 'Panel',
    'blurb': 'Roughly twice as wide as it is tall, for a corner with room to spare.',
    'themes': [
      {
        'name': 'Frostbite',
        'src': '/img/premades/frostbite.png',
        'width': 608,
        'height': 428
      },
      {
        'name': 'Pixel Quest',
        'src': '/img/premades/pixel-quest.png',
        'width': 688,
        'height': 312
      },
      {
        'name': 'Arcade',
        'src': '/img/premades/arcade.png',
        'width': 688,
        'height': 348
      }
    ]
  },
  {
    'name': 'Portrait',
    'blurb': 'Taller than wide, for the side of a scene.',
    'themes': [
      {
        'name': 'Detached',
        'src': '/img/premades/detached.png',
        'width': 351,
        'height': 469
      },
      {
        'name': 'Stacked',
        'src': '/img/premades/stacked.png',
        'width': 348,
        'height': 448
      },
      {
        'name': 'Snapshot',
        'src': '/img/premades/snapshot.png',
        'width': 348,
        'height': 416
      }
    ]
  }
]
</script>

<template>
  <div class="not-prose grid gap-10">
    <section v-for="group in groups" :key="group.name">
      <h2 :id="group.name.toLowerCase()" class="text-xl font-semibold text-highlighted">
        {{ group.name }}
      </h2>
      <p class="mt-1 text-sm text-muted">
        {{ group.blurb }}
      </p>
      <div class="qf-premades mt-4" :class="`qf-premades-${group.name.toLowerCase()}`">
        <figure v-for="theme in group.themes" :key="theme.src" class="qf-premade">
          <div class="qf-premade-stage">
            <img :src="theme.src" :alt="theme.name" :width="theme.width" :height="theme.height" loading="lazy">
          </div>
          <figcaption>{{ theme.name }}</figcaption>
        </figure>
      </div>
    </section>
  </div>
</template>
