// The changelog, read from CHANGELOG.md in the bot's repo so there is one copy
// of it. The dashboard's What's new page reads the same file, with the parser
// in the bot's services/changelog.js; a new shape in the file needs both.
//
//     ## 45.0.0                 <- a release, optionally "45.0.0 - 2026-12-17"
//     ### New                   <- a group inside it
//     - Something that changed  <- an entry, which can wrap over lines
//       - and a list inside it  <- indented, so it stays part of that entry

const CHANGELOG_URL = 'https://raw.githubusercontent.com/conditionull/queueify/main/CHANGELOG.md'

export interface ChangelogEntry {
  text: string
  children: string[]
}

export interface ChangelogRelease {
  // The heading's anchor. No dots: "#v45.1.0" is not a valid selector.
  id: string
  version: string
  date: string
  groups: { name: string, entries: ChangelogEntry[] }[]
}

export type InlinePart = { type: 'text' | 'strong' | 'code' | 'link', text: string, href?: string }

export async function fetchChangelog(): Promise<string> {
  const res = await fetch(CHANGELOG_URL)
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`)
  return res.text()
}

export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = []
  let release: ChangelogRelease | undefined
  let entry: ChangelogEntry | undefined

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim()

    if (!line) {
      entry = undefined
      continue
    }

    const heading = line.match(/^##\s+(\S+)(?:\s+[-—]\s+(.+))?/)
    if (heading) {
      const version = heading[1]!
      release = {
        id: /^\d/.test(version) ? `v${version.replaceAll('.', '-')}` : version.toLowerCase(),
        version,
        date: heading[2] ?? '',
        groups: [],
      }
      releases.push(release)
      entry = undefined
      continue
    }

    // The introduction above the first release
    if (!release) continue

    const group = line.match(/^###\s+(.+)/)
    if (group) {
      release.groups.push({ name: group[1]!, entries: [] })
      entry = undefined
      continue
    }

    const bullet = line.match(/^[-*]\s+(.+)/)
    if (bullet && entry && /^\s/.test(raw)) {
      entry.children.push(bullet[1]!)
    }
    else if (bullet) {
      if (!release.groups.length) release.groups.push({ name: '', entries: [] })
      entry = { text: bullet[1]!, children: [] }
      release.groups.at(-1)!.entries.push(entry)
    }
    else if (entry?.children.length) {
      entry.children[entry.children.length - 1] += ` ${line}`
    }
    else if (entry) {
      entry.text += ` ${line}`
    }
  }

  return releases.filter(r => r.groups.some(g => g.entries.length))
}

/** Splits an entry into its bold, code, and links. Bold can hold the others. */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = []
  const pattern = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|<(https?:\/\/[^\s>]+)>/g
  let last = 0

  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ type: 'text', text: text.slice(last, match.index) })
    if (match[1]) parts.push({ type: 'strong', text: match[1] })
    else if (match[2]) parts.push({ type: 'code', text: match[2] })
    else if (match[3]) parts.push({ type: 'link', text: match[3], href: match[4] })
    else parts.push({ type: 'link', text: match[5]!, href: match[5] })
    last = match.index + match[0].length
  }

  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) })
  return parts
}
