import type { Preview } from '../shared/types'
import { computeWarnings } from '../shared/warnings'
import { FetchPageError, fetchPage } from './fetch-page'
import { probePageImages } from './image-info'

export { FetchPageError }

export async function buildPreview(url: string): Promise<Preview> {
  const page = await fetchPage(url)
  const images = await probePageImages(page)
  return { page, images, warnings: computeWarnings(page, images) }
}
