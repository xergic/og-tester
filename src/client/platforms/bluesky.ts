import type { Platform } from '../../shared/types'
import './bluesky.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const bluesky: Platform = {
  id: 'bluesky',
  name: 'Bluesky',
  width: 600,
  render,
}
