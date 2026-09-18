import type { Platform, PlatformId } from '../../shared/types'
import { bluesky } from './bluesky'
import { discord } from './discord'
import { facebook } from './facebook'
import { google } from './google'
import { imessage } from './imessage'
import { linkedin } from './linkedin'
import { mastodon } from './mastodon'
import { messenger } from './messenger'
import { pinterest } from './pinterest'
import { slack } from './slack'
import { telegram } from './telegram'
import { threads } from './threads'
import { whatsapp } from './whatsapp'
import { x } from './x'

export const platforms: Platform[] = [
  facebook,
  messenger,
  x,
  threads,
  linkedin,
  pinterest,
  bluesky,
  mastodon,
  slack,
  discord,
  whatsapp,
  imessage,
  telegram,
  google,
]

export type GroupId = 'social' | 'messaging' | 'search'

const GROUP_LABELS: Record<GroupId, string> = {
  social: 'Social feeds',
  messaging: 'Messaging',
  search: 'Search',
}

const GROUP_ORDER: GroupId[] = ['social', 'messaging', 'search']

export const PLATFORM_META: Record<PlatformId, { group: GroupId }> = {
  facebook: { group: 'social' },
  messenger: { group: 'messaging' },
  x: { group: 'social' },
  threads: { group: 'social' },
  linkedin: { group: 'social' },
  pinterest: { group: 'social' },
  bluesky: { group: 'social' },
  mastodon: { group: 'social' },
  slack: { group: 'messaging' },
  discord: { group: 'messaging' },
  whatsapp: { group: 'messaging' },
  imessage: { group: 'messaging' },
  telegram: { group: 'messaging' },
  google: { group: 'search' },
}

export interface PlatformGroup {
  label: string
  ids: PlatformId[]
}

export const groups: PlatformGroup[] = GROUP_ORDER.map((groupId) => ({
  label: GROUP_LABELS[groupId],
  ids: platforms.filter((pf) => PLATFORM_META[pf.id].group === groupId).map((pf) => pf.id),
})).filter((group) => group.ids.length > 0)
