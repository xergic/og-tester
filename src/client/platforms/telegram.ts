import type { Platform } from '../../shared/types'
import './telegram.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const telegram: Platform = {
  id: 'telegram',
  name: 'Telegram',
  width: 320,
  render,
}
