import type { Platform } from '../../shared/types'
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
