import type { Platform } from '../../shared/types'
import './linkedin.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const linkedin: Platform = {
  id: 'linkedin',
  name: 'LinkedIn',
  width: 552,
  render,
}
