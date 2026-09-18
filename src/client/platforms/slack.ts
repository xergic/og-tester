import type { Platform } from '../../shared/types'
import './slack.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const slack: Platform = {
  id: 'slack',
  name: 'Slack',
  width: 400,
  render,
}
