import type { Platform } from '../../shared/types'
import './x.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const x: Platform = {
  id: 'x',
  name: 'X',
  width: 500,
  render,
}
