import type { Platform } from '../../shared/types'
import './discord.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const discord: Platform = {
  id: 'discord',
  name: 'Discord',
  width: 432,
  render,
}
