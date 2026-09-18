import type { Platform } from '../../shared/types'
import './messenger.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const messenger: Platform = {
  id: 'messenger',
  name: 'Messenger',
  width: 328,
  render,
}
