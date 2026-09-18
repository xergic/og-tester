import type { Platform } from '../../shared/types'
import './imessage.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const imessage: Platform = {
  id: 'imessage',
  name: 'iMessage',
  width: 300,
  render,
}
