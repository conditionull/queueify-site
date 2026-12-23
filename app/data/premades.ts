// The 18 premades, with the names, sizes, and descriptions Queueify gives them.
// Their pictures are the home page's.
export type PremadeShape = 'Banner' | 'Panel' | 'Portrait'
export interface Premade { id: string, name: string, shape: PremadeShape, size: string, about: string }

export const PREMADES: Premade[] = [
  { id: 'vinyl', name: 'Vinyl', shape: 'Banner', size: '540 × 204', about: 'The album art as the label of a spinning record, sticking out of its sleeve. It stops when the music does.' },
  { id: 'cyberpunk', name: 'Cyberpunk', shape: 'Banner', size: '730 × 140', about: 'A loud yellow slab with a cut corner, a slanted end, and slashes trailing off it. Black type with a red edge, and the song glitches over when it changes.' },
  { id: 'dynamic-island', name: 'Dynamic Island', shape: 'Banner', size: '420 × 158', about: 'A black island like the iPhone\'s: the art, title, and artist, the time underneath, and a waveform in the album\'s color. As a viewer\'s song starts, it grows to show who asked for it.' },
  { id: 'grimoire', name: 'Grimoire', shape: 'Banner', size: '680 × 240', about: 'A spell being cast: the art in a magic circle of gold rings and sparkles, on pale sky blue with a serif title.' },
  { id: 'broadcast', name: 'Broadcast', shape: 'Banner', size: '760 × 152', about: 'A TV lower third with an on-air tag, and the next requests with who asked for them sliding in underneath.' },
  { id: 'aurora', name: 'Aurora', shape: 'Banner', size: '680 × 224', about: 'Your album art melted into a soft glow behind glass, with everything centered over it and a drifting squiggle bar.' },
  { id: 'pocket', name: 'Pocket', shape: 'Banner', size: '680 × 264', about: 'A player card with the art on the right, a live dot, and a small pill of player buttons.' },
  { id: 'blocky', name: 'Blocky', shape: 'Banner', size: '640 × 200', about: 'A survival-sandbox look: the art pixelated in a stone slot, pixel text with a hard shadow, and an XP bar for progress.' },
  { id: 'default', name: 'Default', shape: 'Banner', size: '680 × 160', about: 'Square art flush to the left edge, title and artist beside it, on an album-colored gradient.' },
  { id: 'swag', name: 'Swag', shape: 'Banner', size: '680 × 165', about: 'The built-in swag theme: art down the left edge, a big bold title over the artist, and a flat bar along the bottom.' },
  { id: 'detached-wide', name: 'Detached Wide', shape: 'Banner', size: '620 × 200', about: 'Detached on its side: the art on a tile of its own, with the song and the progress bar on tiles beside it.' },
  { id: 'minimal', name: 'Minimal', shape: 'Banner', size: '414 × 40', about: 'The built-in minimal theme: a slim pill with an equalizer, the title and artist either side of a dotted divider, and a short bar.' },
  { id: 'frostbite', name: 'Frostbite', shape: 'Panel', size: '560 × 380', about: 'Frosted glass around the art and title, with a wide two-tone waveform and the times along the bottom.' },
  { id: 'pixel-quest', name: 'Pixel Quest', shape: 'Panel', size: '640 × 264', about: 'The album art as a blocky game world, with the song in pixel lettering over it, a row of controls, and a green bar for progress.' },
  { id: 'arcade', name: 'Arcade', shape: 'Panel', size: '640 × 300', about: 'A handheld game console: a pixelated screen, a glowing LCD title, and a D-pad with A and B buttons.' },
  { id: 'detached', name: 'Detached', shape: 'Portrait', size: '303 × 421', about: 'Art, text, and the progress bar on tiles of their own, with your scene showing between them.' },
  { id: 'stacked', name: 'Stacked', shape: 'Portrait', size: '300 × 400', about: 'Art on top, centered text underneath, good for a corner.' },
  { id: 'snapshot', name: 'Snapshot', shape: 'Portrait', size: '300 × 368', about: 'An instant photo with a strip of tape and a doodled heart, captioned by hand.' },
]
