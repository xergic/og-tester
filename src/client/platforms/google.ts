import type { Platform } from '../../shared/types'
import './google.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const google: Platform = {
  id: 'google',
  name: 'Google Search',
  width: 600,
  render,
}
