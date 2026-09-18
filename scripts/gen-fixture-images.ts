import { deflateSync } from 'node:zlib'

interface ImageDefinition {
  name: string
  width: number
  height: number
}

const images: readonly ImageDefinition[] = [
  { name: '1200x630.png', width: 1200, height: 630 },
  { name: '400x400.png', width: 400, height: 400 },
  { name: '400x210.png', width: 400, height: 210 },
  { name: '1000x1500.png', width: 1000, height: 1500 },
]

const palette: readonly (readonly [number, number, number])[] = [
  [17, 94, 89],
  [14, 116, 144],
  [30, 64, 175],
  [109, 40, 217],
  [190, 24, 93],
  [194, 65, 12],
  [180, 83, 9],
  [22, 101, 52],
]

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const result = new Uint8Array(12 + data.length)
  const view = new DataView(result.buffer)
  view.setUint32(0, data.length)
  result.set(new TextEncoder().encode(type), 4)
  result.set(data, 8)
  view.setUint32(8 + data.length, crc32(result.subarray(4, 8 + data.length)))
  return result
}

function imagePixels(width: number, height: number): Uint8Array {
  const data = new Uint8Array(height * (width * 3 + 1))
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 3 + 1)
    data[row] = 0
    for (let x = 0; x < width; x += 1) {
      let color = palette[(Math.floor(x / 80) + Math.floor(y / 80)) % palette.length] ?? [
        17, 94, 89,
      ]
      const diagonal = x / width + y / height
      if (Math.abs(diagonal - 0.72) < 0.045) color = [251, 191, 36]
      if (x > width * 0.58 && y > height * 0.14 && y < height * 0.57) color = [244, 63, 94]
      const circle = (x - width * 0.28) ** 2 + (y - height * 0.69) ** 2
      if (circle < Math.min(width, height) ** 2 * 0.025) color = [34, 211, 238]
      data.set(color, row + 1 + x * 3)
    }
  }
  return data
}

function png(width: number, height: number): Uint8Array {
  const header = new Uint8Array(13)
  const headerView = new DataView(header.buffer)
  headerView.setUint32(0, width)
  headerView.setUint32(4, height)
  header[8] = 8
  header[9] = 2
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
  const pieces = [
    signature,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(imagePixels(width, height))),
    chunk('IEND', new Uint8Array()),
  ]
  const length = pieces.reduce((total, piece) => total + piece.length, 0)
  const result = new Uint8Array(length)
  let offset = 0
  for (const piece of pieces) {
    result.set(piece, offset)
    offset += piece.length
  }
  return result
}

await Promise.all(
  images.map(async ({ name, width, height }) => {
    const output = png(width, height)
    if (output.byteLength >= 100 * 1024) throw new Error(`${name} exceeds 100 KB.`)
    await Bun.write(`${import.meta.dir}/../tests/fixtures/img/${name}`, output)
    console.info(`Wrote ${name} (${output.byteLength} bytes)`)
  }),
)
