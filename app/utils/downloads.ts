// Where each download lives, and which one suits the visitor's computer.
//
// The file names carry no version: the bot's release workflow publishes the
// same names every time, so "releases/latest/download/<name>" always points at
// the newest one and nothing here changes from release to release.

export const REPO = 'conditionull/queueify'
const LATEST = `https://github.com/${REPO}/releases/latest/download`

export type PlatformId = 'windows' | 'mac-arm64' | 'mac-x64' | 'linux'

export interface DownloadFile {
  label: string
  file: string
  url: string
  note: string
}

export interface Platform {
  id: PlatformId
  name: string
  // What the main button says, after "Download for"
  short: string
  icon: string
  primary: DownloadFile
  alternate?: DownloadFile
}

function file(name: string, label: string, note: string): DownloadFile {
  return { label, file: name, url: `${LATEST}/${name}`, note }
}

export const PLATFORMS: Record<PlatformId, Platform> = {
  'windows': {
    id: 'windows',
    name: 'Windows',
    short: 'Windows',
    icon: 'i-simple-icons-windows',
    primary: file('Queueify-Setup.exe', 'Installer', 'Windows 10 and 11. Adds a Start menu shortcut, no admin rights needed'),
    alternate: file('Queueify-windows-x64.zip', 'Zip', 'The same app as a folder you can put anywhere'),
  },
  'mac-arm64': {
    id: 'mac-arm64',
    name: 'macOS, Apple Silicon',
    short: 'Mac',
    icon: 'i-simple-icons-apple',
    primary: file('Queueify-mac-arm64.zip', 'Apple Silicon', 'Macs with an M1 chip or newer'),
  },
  'mac-x64': {
    id: 'mac-x64',
    name: 'macOS, Intel',
    short: 'Intel Mac',
    icon: 'i-simple-icons-apple',
    primary: file('Queueify-mac-x64.zip', 'Intel', 'Macs from before Apple Silicon'),
  },
  'linux': {
    id: 'linux',
    name: 'Linux',
    short: 'Linux',
    icon: 'i-simple-icons-linux',
    primary: file('Queueify-linux-x64.tar.gz', 'x64', '64-bit Intel and AMD'),
  },
}

/**
 * The visitor's platform, or null for a phone or anything unrecognized.
 *
 * A Mac's browser cannot be trusted to say which chip it has - Safari reports
 * Intel on every Mac - so a Mac is Apple Silicon unless a Chromium browser
 * says otherwise. The download page offers the other one either way.
 */
export async function detectPlatform(): Promise<PlatformId | null> {
  if (typeof navigator === 'undefined') return null

  const ua = navigator.userAgent
  const uaData = (navigator as Navigator & { userAgentData?: { platform?: string, mobile?: boolean, getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }> } }).userAgentData

  if (uaData?.mobile || /Android|iPhone|iPad|iPod/i.test(ua)) return null

  const platform = uaData?.platform || navigator.platform || ''

  if (/Win/i.test(platform) || /Windows/i.test(ua)) return 'windows'

  if (/Mac/i.test(platform) || /Mac OS X/i.test(ua)) {
    // An iPad asking for the desktop site says Mac, but has a touch screen.
    if (navigator.maxTouchPoints > 1) return null
    try {
      const hints = await uaData?.getHighEntropyValues?.(['architecture'])
      if (hints?.architecture === 'x86') return 'mac-x64'
    }
    catch {
      // No hints: assume Apple Silicon, as above.
    }
    return 'mac-arm64'
  }

  if (/Linux|X11/i.test(platform) || /Linux/i.test(ua)) return 'linux'

  return null
}

export interface LatestRelease {
  version: string
  date: string
  url: string
  // Each file's size in bytes, by file name
  sizes: Record<string, number>
}

/** 57.9 MB, for a download's label. */
export function formatSize(bytes?: number) {
  return bytes ? `${(bytes / 1e6).toFixed(1)} MB` : ''
}

/**
 * The newest release, from GitHub's API. null before the first release is
 * published, so the page can say so instead of offering links that 404.
 */
export async function fetchLatestRelease(): Promise<LatestRelease | null | 'unknown'> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (res.status === 404) return null
    if (!res.ok) return 'unknown'
    const data = await res.json()
    return {
      version: String(data.tag_name || '').replace(/^v/, ''),
      date: data.published_at,
      url: data.html_url,
      sizes: Object.fromEntries((data.assets || []).map((a: { name: string, size: number }) => [a.name, a.size])),
    }
  }
  catch {
    // Offline, or the API's hourly limit: the links still work, the page
    // just cannot name the version.
    return 'unknown'
  }
}
