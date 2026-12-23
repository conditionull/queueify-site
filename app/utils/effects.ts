// The song effects, for the pages that play them: the picker (pages/fx.vue)
// and the docs' EffectPlayer.

// The same effects, in the same groups, as effects.js and services/perks.js.
export const FX_GROUPS = [
  { name: 'burst', label: 'Bursts', effects: ['sparkles', 'stars', 'confetti', 'hearts', 'notes', 'fireworks', 'pixels', 'coins', 'embers', 'bubbles', 'petals'] },
  { name: 'widget', label: 'The widget itself', effects: ['scatter', 'wave', 'jelly', 'glitch', 'heartbeat', 'spotlight'] },
  { name: 'light', label: 'Light shows', effects: ['comet', 'neon', 'warp', 'aurora', 'scanline', 'lightning', 'supernova', 'vortex'] },
  { name: 'glow', label: 'Glow', effects: ['bokeh', 'glimmer', 'fairy', 'mist', 'shine', 'flare', 'halo', 'glitter', 'wisps', 'love', 'starfall', 'fountain', 'bloom'] },
  { name: 'magic', label: 'Magic', effects: ['ripple', 'rune', 'blaze', 'meteors', 'swirl', 'portal', 'poof', 'crackle', 'slash', 'impact'] },
]
export const FX_LABELS: Record<string, string> = {
  sparkles: 'Sparkles', stars: 'Stars', confetti: 'Confetti', hearts: 'Hearts', notes: 'Notes', fireworks: 'Fireworks',
  pixels: 'Pixels', coins: 'Coins', embers: 'Embers', bubbles: 'Bubbles', petals: 'Petals', scatter: 'Scatter', wave: 'Wave',
  jelly: 'Jelly', glitch: 'Glitch', heartbeat: 'Heartbeat', spotlight: 'Spotlight', comet: 'Comet', neon: 'Neon trace',
  warp: 'Warp', aurora: 'Aurora', scanline: 'Scanline', lightning: 'Lightning', supernova: 'Supernova', vortex: 'Vortex',
  bokeh: 'Bokeh', glimmer: 'Glimmer', fairy: 'Fairy dust', mist: 'Mist', shine: 'Shine', flare: 'Lens flare', halo: 'Halo', glitter: 'Glitter', wisps: 'Wisps', love: 'Love', starfall: 'Starfall', fountain: 'Fountain', bloom: 'Bloom', ripple: 'Ripple', rune: 'Rune', blaze: 'Blaze', meteors: 'Meteors', swirl: 'Swirl', portal: 'Portal', poof: 'Poof', crackle: 'Crackle', slash: 'Slash', impact: 'Impact',
}

export const FX_PALETTES = [
  { name: 'album', label: 'Album', swatch: 'conic-gradient(from 200deg, #1da9c6, #98e6fa, #345555, #1da9c6)' },
  { name: 'rainbow', label: 'Rainbow', swatch: 'conic-gradient(#ff4d4d, #ffd43b, #51cf66, #339af0, #cc5de8, #ff4d4d)' },
  { name: 'gold', label: 'Gold', swatch: 'linear-gradient(135deg, #fff3c4, #ffd24a, #f0a000)' },
  { name: 'silver', label: 'Silver', swatch: 'linear-gradient(135deg, #ffffff, #dfe6f2, #9fb0c8)' },
  { name: 'ice', label: 'Ice', swatch: 'linear-gradient(135deg, #e6fcff, #7fe7ff, #3a9dff)' },
  { name: 'fire', label: 'Fire', swatch: 'linear-gradient(135deg, #fff2a8, #ffa200, #ff4a1c)' },
  { name: 'candy', label: 'Candy', swatch: 'linear-gradient(135deg, #ffd1ec, #ff7ac6, #a98bff)' },
  { name: 'neon', label: 'Neon', swatch: 'linear-gradient(135deg, #2dff9a, #00d9ff, #ff3df2)' },
  { name: 'sunset', label: 'Sunset', swatch: 'linear-gradient(135deg, #ffe29a, #ff8a5c, #ff4f8b)' },
]

let loading: Promise<any> | undefined

/** The bot's own effects, public/fx/effects.js, fetched the first time a page plays one. */
export function fxLoaded(): Promise<any> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = '/fx/effects.js'
    script.onload = () => resolve((window as any).QueueifyFx)
    script.onerror = () => {
      // Asked for again the next time, rather than never playing until a reload.
      loading = undefined
      script.remove()
      reject(new Error('effects.js did not load'))
    }
    document.head.append(script)
  })
  return loading
}
