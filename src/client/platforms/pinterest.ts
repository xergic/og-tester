import type { Platform } from '../../shared/types'
import './pinterest.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const pinterest: Platform = {
  id: 'pinterest',
  name: 'Pinterest',
  width: 300,
  render,
}
