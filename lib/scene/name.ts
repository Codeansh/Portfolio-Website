import { COUNT } from './shapes'

/** Rows stand two deep in the letters, so each letter has some body. */
const LAYERS = 2

/**
 * Places every row in a word, for the opening. Three numbers per row: x, y and layer, with
 * the word 1 wide and centred on 0. `cell` is the space each row fills.
 */
export function packName(text: string, family: string) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const draw = (size: number) => {
    const font = `800 ${size}px ${family}`
    ctx.font = font
    canvas.width = Math.ceil(ctx.measureText(text).width) + 2
    canvas.height = Math.ceil(size)
    // Resizing a canvas clears its settings.
    ctx.font = font
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 1, size * 0.54)
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const cells: [number, number][] = []
    for (let x = 0; x < canvas.width; x++)
      for (let y = 0; y < canvas.height; y++) if (data[(y * canvas.width + x) * 4 + 3] > 127) cells.push([x, y])
    return cells
  }

  // The finest lettering the rows can fill.
  let size = 16
  let cells = draw(size)
  for (let more = cells; more.length <= COUNT / LAYERS && size < 120; more = draw(++size)) cells = more
  const width = Math.max(...cells.map(([x]) => x)) - Math.min(...cells.map(([x]) => x)) + 1
  const left = Math.min(...cells.map(([x]) => x))
  const top = Math.min(...cells.map(([, y]) => y))
  const height = Math.max(...cells.map(([, y]) => y)) - top + 1

  // Both run left to right, so each row melts into a part of the table close by.
  const places = new Float32Array(COUNT * 3)
  for (let n = 0; n < COUNT; n++) {
    const row = (n % 50) * 100 + Math.floor(n / 50)
    const slot = Math.floor((n / COUNT) * cells.length * LAYERS)
    const [x, y] = cells[Math.floor(slot / LAYERS)]
    places.set([(x - left + 0.5) / width - 0.5, (height / 2 - (y - top) - 0.5) / width, slot % LAYERS], row * 3)
  }
  return { places, cell: 1 / width }
}
