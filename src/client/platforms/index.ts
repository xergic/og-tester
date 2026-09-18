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

export const PLATFORM_META: Record<PlatformId, { group: GroupId; color: string }> = {
  facebook: { group: 'social', color: '#1877f2' },
  messenger: { group: 'messaging', color: '#00b2ff' },
  x: { group: 'social', color: '#000000' },
  threads: { group: 'social', color: '#000000' },
  linkedin: { group: 'social', color: '#0a66c2' },
  pinterest: { group: 'social', color: '#e60023' },
  bluesky: { group: 'social', color: '#1185fe' },
  mastodon: { group: 'social', color: '#6364ff' },
  slack: { group: 'messaging', color: '#611f69' },
  discord: { group: 'messaging', color: '#5865f2' },
  whatsapp: { group: 'messaging', color: '#25d366' },
  imessage: { group: 'messaging', color: '#34c759' },
  telegram: { group: 'messaging', color: '#26a5e4' },
  google: { group: 'search', color: '#4285f4' },
}

export interface PlatformGroup {
  label: string
  ids: PlatformId[]
}

export const groups: PlatformGroup[] = GROUP_ORDER.map((groupId) => ({
  label: GROUP_LABELS[groupId],
  ids: platforms.filter((pf) => PLATFORM_META[pf.id].group === groupId).map((pf) => pf.id),
})).filter((group) => group.ids.length > 0)
