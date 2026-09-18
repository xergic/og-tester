import { raw } from './html'

/** Inline SVG strings for post chrome. `currentColor`, sized via CSS (`width`/`height`/`font-size`). */
export const icons = {
  like: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 8h3v10H2zm5.5 0 3.8-7c.3-.6 1-.9 1.6-.6.9.4 1.4 1.3 1.3 2.3L13.6 7H17a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 15.6 18H7.5z"/></svg>',
  ),
  heart: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 17.3 8.6 16C4 11.8 1 9.1 1 5.8 1 3.1 3.1 1 5.8 1c1.5 0 3 .7 3.9 1.9C10.6 1.7 12.1 1 13.6 1 16.3 1 18.4 3.1 18.4 5.8c0 3.3-3 6-7.6 10.2z"/></svg>',
  ),
  comment: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 3h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H8l-4 4v-4H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/></svg>',
  ),
  reply: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5 5 10l7 5M5 10h9a4 4 0 0 1 4 4v1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
  share: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M14 2 8 8l2 2 6-6zM6 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm8 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM7.7 11.9l4.8 2.4M7.7 10.1l4.8-2.4" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>',
  ),
  repost: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h9a3 3 0 0 1 3 3v1M16 13H7a3 3 0 0 1-3-3v-1M6 4 4 7l2.5 2M14 16l2.5-2.5L14 11" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
  send: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 10 17 2l-5 16-3.5-6.5z"/></svg>',
  ),
  bookmark: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M5 2h10a1 1 0 0 1 1 1v15l-6-3.5L4 18V3a1 1 0 0 1 1-1z"/></svg>',
  ),
  globe: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="10" cy="10" r="8"/><path d="M2 10h16M10 2a13 13 0 0 1 0 16 13 13 0 0 1 0-16z"/></svg>',
  ),
  moreDots: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><circle cx="4" cy="10" r="1.8"/><circle cx="10" cy="10" r="1.8"/><circle cx="16" cy="10" r="1.8"/></svg>',
  ),
  close: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4l12 12M16 4 4 16" stroke-linecap="round"/></svg>',
  ),
  chevronDown: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
  search: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="9" r="6"/><path d="m17 17-4-4" stroke-linecap="round"/></svg>',
  ),
  verified: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 1l2.2 1.3 2.5-.5 1.3 2.2 2.5.9-.2 2.6 1.7 2-1.7 2 .2 2.6-2.5.9-1.3 2.2-2.5-.5L10 19l-2.2-1.3-2.5.5-1.3-2.2-2.5-.9.2-2.6L0 10.5l1.7-2-.2-2.6 2.5-.9L5.3 2.8l2.5.5z"/><path d="M6.5 10.2l2.3 2.3 4.7-4.9" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
} as const
