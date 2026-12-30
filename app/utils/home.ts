// What the home page shows: the made-up songs its demos play, the premade
// themes, and the pictures' sizes, so nothing jumps as they load.
const IMG = '/img/home'

export interface HomeSkin {
  cover: string
  title: string
  artist: string
  length: string
  // Why a request for it is turned away on the page, if it is
  refused?: 'long' | 'explicit'
  link: string
  // The hero's background, its text, and text on that text's color
  light: [string, string, string]
  dark: [string, string, string]
  // The widget: its panel, and the bright color out of the cover
  panel: string
  vivid: string
}

export const HOME_SONGS: HomeSkin[] = [
  { cover: `${IMG}/covers/den.svg`, title: 'Slow Elevator', artist: 'Junie Park', length: '3:44', link: '4cKx', light: ['#f0a35c', '#3a1608', '#fff'], dark: ['#6d3417', '#ffe2ca', '#4a1f0b'], panel: '#3a2015', vivid: '#ffb56b' },
  { cover: `${IMG}/covers/ice.svg`, title: 'Glass Lake', artist: 'Hana Lind', length: '4:02', link: '7gHb', light: ['#a9dcf0', '#0f3247', '#fff'], dark: ['#1c5570', '#dcf4ff', '#0f3247'], panel: '#15354a', vivid: '#8bd8f7' },
  { cover: `${IMG}/covers/pixel.svg`, title: 'Extra Life', artist: 'Dovetail', length: '2:51', link: '1eXl', light: ['#ff9ac4', '#35103f', '#fff'], dark: ['#74295a', '#ffe1ef', '#4a1540'], panel: '#231f4d', vivid: '#5ff2d0' },
  { cover: `${IMG}/covers/moon.svg`, title: 'Moth and Lantern', artist: 'Vesper', length: '3:18', link: '0mOt', light: ['#c3a6f0', '#26103f', '#fff'], dark: ['#4c3585', '#ecdfff', '#2f1c5c'], panel: '#241436', vivid: '#f6e0a8' },
  { cover: `${IMG}/covers/field.svg`, title: 'Greenhouse', artist: 'Small Hours', length: '14:20', refused: 'long', link: '6gRn', light: ['#a5d77d', '#183613', '#fff'], dark: ['#2f5f24', '#e4fad3', '#1d4015'], panel: '#1f3b1a', vivid: '#c9f59b' },
  { cover: `${IMG}/covers/neon.svg`, title: 'Night Shift', artist: 'Metro Kids', length: '3:07', refused: 'explicit', link: '2nSh', light: ['#fcee0a', '#15181c', '#fff'], dark: ['#2c323c', '#fcee0a', '#15181c'], panel: '#10151c', vivid: '#ff4b5c' },
]

export interface HomeTheme { id: string, label: string, w: number, h: number }

const theme = (id: string, label: string, w: number, h: number): HomeTheme => ({ id, label, w, h })
export const homeImage = (name: string) => `${IMG}/${name}.webp`

// The 20 premades, as two rows. The sizes are the pictures' own.
export const HOME_THEMES: HomeTheme[][] = [
  [
    theme('vinyl', 'Vinyl', 1080, 408), theme('blocky', 'Blocky', 1100, 461), theme('stacked', 'Stacked', 600, 800),
    theme('cyberpunk', 'Cyberpunk', 1100, 211), theme('lollipop', 'Lollipop', 912, 248), theme('frostbite', 'Frostbite', 1100, 746), theme('minimal', 'Minimal', 828, 80),
    theme('encore', 'Encore', 1100, 362), theme('grimoire', 'Grimoire', 1100, 477), theme('snapshot', 'Snapshot', 600, 736), theme('pocket', 'Pocket', 1100, 427),
  ],
  [
    theme('aurora', 'Aurora', 1100, 362), theme('peek', 'Peek', 880, 284), theme('detached', 'Detached', 606, 842),
    theme('sticker', 'Sticker', 1100, 381), theme('default', 'Default', 1100, 259), theme('dynamic-island', 'Dynamic Island', 840, 316),
    theme('pixel-quest', 'Pixel Quest', 1100, 454), theme('swag', 'Swag', 1100, 267), theme('detached-wide', 'Detached Wide', 1100, 355),
  ],
]

/** Tells `run` whether `el` is at least half in view, from now until the component goes. */
export function whileSeen(el: Ref<HTMLElement | null>, run: (seen: boolean) => void, threshold = 0.5) {
  let watcher: IntersectionObserver | null = null
  onMounted(() => {
    if (!el.value) return
    watcher = new IntersectionObserver(entries => run(entries.at(-1)!.isIntersecting), { threshold })
    watcher.observe(el.value)
  })
  onBeforeUnmount(() => watcher?.disconnect())
}

export const pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))
export const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
