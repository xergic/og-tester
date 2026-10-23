import type { Preview } from '../shared/types'
import { computeWarnings } from '../shared/warnings'
import { FetchPageError, type FetchPageOptions, fetchPage } from './fetch-page'
import { probePageImages } from './image-info'

export { FetchPageError }

export async function buildPreview(url: string, options?: FetchPageOptions): Promise<Preview> {
  const page = await fetchPage(url, options)
  const images = await probePageImages(page)
  return { page, images, warnings: computeWarnings(page, images) }
}
