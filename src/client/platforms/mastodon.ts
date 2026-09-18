import type { Platform } from '../../shared/types'
import './mastodon.css'

function render(): string {
  return '<div class="stub-placeholder">Not implemented yet</div>'
}

export const mastodon: Platform = {
  id: 'mastodon',
  name: 'Mastodon',
  width: 600,
  render,
}
