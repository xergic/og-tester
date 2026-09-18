import type { Platform } from '../../shared/types'
import './whatsapp.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const whatsapp: Platform = {
  id: 'whatsapp',
  name: 'WhatsApp',
  width: 340,
  render,
}
