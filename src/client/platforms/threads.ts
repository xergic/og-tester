import type { Platform } from '../../shared/types'
import './threads.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const threads: Platform = {
  id: 'threads',
  name: 'Threads',
  width: 470,
  render,
}
