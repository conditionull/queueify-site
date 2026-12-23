<script setup lang="ts">
/*
 * A request's way to the screen: the song's cover runs along a rail, and each
 * rule is a barrier across it that lifts, or doesn't.
 */
// The name, this page's setting for it, and the name that fits on a phone.
const CHECKS = [
  ['Wait between requests', 'Once a minute', 'Wait'], ['Song length', 'Up to 6 minutes', 'Length'],
  ['Asked for already', 'Not in the queue twice', 'Repeat'], ['Blocked people, artists, and songs', 'Your own list', 'Blocked'],
  ['Explicit songs', 'Not here', 'Explicit'], ['Subs only', 'Off here', 'Subs'],
]
const STOPPED_BY = { long: 1, repeat: 2, explicit: 4 }
const REPLY = { long: 'song is too long, max 360s', repeat: 'that song is already in the queue', explicit: 'no explicit songs allowed' }
const BOT = 'sadrobotsdontcry'
const viewers = Object.entries(CHATTERS)

const lines = ref<{ id: number, who: string, text: string }[]>([])
const color = (who: string) => (who === BOT ? '#1db954' : CHATTERS[who as keyof typeof CHATTERS])
let said = 0
const say = (who: string, text: string) => { lines.value = [...lines.value, { id: said++, who, text }].slice(-8) }
say('olticul', 'hiii')
say('Rileyjo7', 'love the overlay')
say('glorysynex', 'this song is so good')
say(BOT, 'Song queue is now open!')

const picked = ref<number | null>(null)
const checks = ref<('' | 'ok' | 'no')[]>(CHECKS.map(() => ''))
const told = ref('Pick a song above.')
const playing = ref({ song: 0, who: 'uhRyvn' })
const way = ref<HTMLElement | null>(null)
const line = ref<HTMLElement | null>(null)
const car = ref<HTMLElement | null>(null)
const fill = ref<HTMLElement | null>(null)

let run = 0
let turn = 0
let queued: number | null = null

async function ask(i: number) {
  const mine = ++run
  const stale = () => mine !== run
  const song = HOME_SONGS[i]!
  const who = viewers[turn++ % viewers.length]![0]
  const calm = prefersCalm()
  picked.value = i
  checks.value = CHECKS.map(() => '')
  told.value = `${who} asks for ${song.title}`
  say(who, `!q open.spotify.com/track/${song.link}…`)
  await nextTick()
  if (!line.value || !car.value || !fill.value) return

  // Measured each time: the page may have been resized since the last one.
  const room = line.value.getBoundingClientRect()
  const size = car.value.offsetWidth
  const end = room.width
  const barriers = [...line.value.querySelectorAll('.hm-arm')].map((arm) => {
    const box = (arm.parentElement as HTMLElement).getBoundingClientRect()
    return box.left + box.width / 2 - room.left
  })
  const shift = (to: number) => `translateX(${to}px)`
  for (const el of [car.value, fill.value]) el.getAnimations().forEach(animation => animation.cancel())

  let from = -size - 8
  const roll = async (to: number, ms: number, easing = 'cubic-bezier(.45,.05,.4,1)') => {
    const options: KeyframeAnimationOptions = { duration: calm ? 1 : ms, easing, fill: 'forwards' }
    const reach = (n: number) => `scaleX(${Math.max(0, (n + size / 2) / end)})`
    fill.value!.animate([{ transform: reach(from) }, { transform: reach(to) }], options)
    const moving = car.value!.animate([{ transform: shift(from), opacity: 1 }, { transform: shift(to), opacity: 1 }], options)
    from = to
    await moving.finished.catch(() => {})
  }

  const why = queued === i ? 'repeat' : song.refused
  const stop = why ? STOPPED_BY[why] : -1
  for (const [n, barrier] of barriers.entries()) {
    await roll(barrier - size - 5, n ? 250 : 420)
    if (stale()) return
    if (n === stop) break
    checks.value[n] = 'ok'
    if (!calm) await pause(110)
    if (stale()) return
  }

  if (why) {
    checks.value[stop] = 'no'
    say(BOT, `@${who} ${REPLY[why]}`)
    told.value = why === 'long'
      ? `Stopped. It’s ${song.length} long, and the limit here is 6 minutes.`
      : why === 'repeat' ? 'Stopped. Somebody already asked for that one.' : 'Stopped. Explicit songs are off here.'
    // Bumps into it, rocks back, and drops off the rail.
    await car.value.animate([
      { transform: shift(from) }, { transform: shift(from + 5), offset: 0.12 }, { transform: shift(from - 12), offset: 0.3 },
      { transform: shift(from - 10), opacity: 1, offset: 0.45 }, { transform: `${shift(from - 20)} translateY(110px) rotate(-24deg)`, opacity: 0 },
    ], { duration: calm ? 1 : 900, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})
    return
  }

  queued = i
  say(BOT, `@${who} song added to queue!! (1 in queue)`)
  told.value = 'It’s in your Spotify queue. When its turn comes, it’s on screen.'
  await roll(end + 20, 460, 'cubic-bezier(.5,0,.8,.6)')
  if (stale()) return
  if (!calm) await pause(260)
  if (stale()) return
  playing.value = { song: i, who }
}

// Shows itself once, the first time it's seen.
whileSeen(way, (seen) => { if (seen && picked.value === null) ask(1) }, 0.4)
onBeforeUnmount(() => { run += 1 })
</script>

<template>
  <section id="request" class="hm-in hm-request">
    <div class="hm-split">
      <h2>How a request reaches the screen</h2>
      <p>
        A viewer types !q with a Spotify link, or redeems a channel point reward. Pick a song and follow it. Here,
        songs stop at 6 minutes, and explicit ones are off.
      </p>
    </div>

    <div class="hm-picks" role="group" aria-label="Pick a song to request">
      <button v-for="(s, i) in HOME_SONGS" :key="s.cover" type="button" :aria-pressed="picked === i" @click="ask(i)">
        <img :src="s.cover" alt="" width="64" height="64" loading="lazy">
        <span><b>{{ s.title }}</b>{{ s.length }}{{ s.refused === 'explicit' ? ', explicit' : '' }}</span>
      </button>
    </div>

    <div ref="way" class="hm-way">
      <div class="hm-talk">
        <TransitionGroup name="hm-line">
          <p v-for="l in lines" :key="l.id"><b :style="{ color: color(l.who) }">{{ l.who }}</b> {{ l.text }}</p>
        </TransitionGroup>
      </div>

      <div ref="line" class="hm-line">
        <div class="hm-rail"><i ref="fill" /></div>
        <ol>
          <li v-for="([check, rule, short], i) in CHECKS" :key="check" :class="checks[i]">
            <span class="hm-gate">
              <i class="hm-arm" />
              <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.8 10 17.6 19.2 6.8" /></svg>
            </span>
            <span><b class="hm-wide">{{ check }}</b><b class="hm-slim">{{ short }}</b><small>{{ rule }}</small></span>
          </li>
        </ol>
        <img ref="car" class="hm-car" :src="HOME_SONGS[picked ?? 1]!.cover" alt="" width="60" height="60">
        <p class="hm-told" aria-live="polite">{{ told }}</p>
      </div>

      <div class="hm-live">
        <img :src="homeImage('w-cyberpunk')" alt="" loading="lazy">
        <Transition name="hm-onair" mode="out-in">
          <HomeWidget :key="`${playing.song} ${playing.who}`" :song="HOME_SONGS[playing.song]!" :who="playing.who" />
        </Transition>
      </div>
    </div>
  </section>
</template>
