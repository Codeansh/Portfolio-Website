import { Euler, Quaternion } from 'three'

/*
  The same 5,000 rows, arranged ten ways. Each shape gives every row a place, a
  tilt, a size and a "hot" value (1 = drawn in the accent colour).
  `raw` replaces the tilt with two numbers the shader uses as a starting place.
  Order matters: it is the order of the data-shape sections on the page.
*/
export const COUNT = 5000

type Row = { p: [number, number, number]; r?: [number, number, number]; s: [number, number, number]; hot?: number; raw?: [number, number] }
type Shape = (i: number, rnd: () => number) => Row

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const bell = (rnd: () => number) => (rnd() + rnd() + rnd() + rnd() - 2) * 1.1
const TAU = Math.PI * 2

/** 0. A raw table, rolling like water. */
const sheet: Shape = (i, rnd) => {
  const u = i % 100
  const v = Math.floor(i / 100)
  return { p: [(u - 49.5) * 0.09, 0, (v - 24.5) * 0.13], s: [0.068, 0.045, 0.1], hot: rnd() < 0.02 ? 1 : 0 }
}

/** 1. Report scheduler: a dial of time slots, some of them booked. */
const dial: Shape = (i) => {
  const ring = i % 25
  const slot = Math.floor(i / 25)
  const a = ((slot + Math.floor(slot / 10) * 0.9) / 218) * TAU
  const r = 1.75 + ring * 0.135
  const booked = (slot % 10 === 3 && ring > 8 && ring < 20) || (ring === 21 && slot % 5 < 2) || (slot % 25 === 7 && ring < 12)
  return { p: [Math.cos(a) * r, Math.sin(a) * r, 0], r: [0, 0, a], s: [0.105, 0.012 + r * 0.019, booked ? 0.34 : 0.1], hot: booked ? 1 : 0 }
}

/** 2. Autocomplete: 20 partitions, sorted inside, one pulled out. */
const index: Shape = (i) => {
  const col = Math.floor(i / 250)
  const row = i % 250
  const pulled = col === 13
  const match = pulled && row > 150 && row < 176
  return {
    p: [
      (col - 9.5) * 0.52,
      match ? (row - 163) * 0.125 + 0.6 : (row - 125) * 0.021,
      pulled ? (match ? 3.6 : 2.3) : 0,
    ],
    raw: [(row - 125) * 0.021, 0],
    s: [0.44, match ? 0.07 : 0.015, 1.1],
    hot: match ? 1 : 0,
  }
}

/** 3. Previews: five pages of exactly 1,000 rows. */
const pages: Shape = (i) => {
  const page = Math.floor(i / 1000)
  const k = i % 1000
  const c = k % 20
  const r = Math.floor(k / 20)
  return {
    p: [(c - 9.5) * 0.25 + (page - 2) * 0.95, (24.5 - r) * 0.1 + (page - 2) * 0.3, (2 - page) * 1.5],
    s: [c === 0 ? 0.12 : 0.21, 0.06, 0.03],
  }
}

/** 4. Data grid: values sorted high to low. */
const grid: Shape = (i, rnd) => {
  const u = i % 100
  const v = Math.floor(i / 100)
  // A fixed shuffle: every row's starting slot is some other row's final one.
  const from = (i * 1777 + 911) % COUNT
  const rank = 1 - (u * 0.75 + v * 0.5) / 100
  const h = 0.06 + Math.max(0, rank) ** 2.4 * 4.4 * (0.93 + rnd() * 0.07)
  return { p: [(u - 49.5) * 0.105, h / 2 - 1.6, (v - 24.5) * 0.13], raw: [((from % 100) - 49.5) * 0.105, (Math.floor(from / 100) - 24.5) * 0.13], s: [0.082, h, 0.1], hot: v % 10 === 4 ? 1 : 0 }
}

/** 5. Bulk upload: the shader runs these through a gate and drops the bad ones. */
const upload: Shape = (i, rnd) => {
  const lane = i % 50
  const step = Math.floor(i / 50)
  return {
    p: [step * 0.104 - 5.2, (Math.floor(lane / 10) - 2) * 0.42, ((lane % 10) - 4.5) * 0.36],
    s: [0.08, 0.26, 0.27],
    hot: rnd() < 0.05 ? 1 : 0,
  }
}

/** 6. Docs Q&A: passages grouped by meaning, the closest group lit. */
const vectors: Shape = (i, rnd) => {
  const g = i % 11
  const a = g * 2.4
  const y = 1 - ((g + 0.5) / 11) * 2
  const flat = Math.sqrt(1 - y * y)
  const spread = 0.42 + (g % 3) * 0.16
  return {
    p: [Math.cos(a) * flat * 2.9 + bell(rnd) * spread, y * 2.5 + bell(rnd) * spread, Math.sin(a) * flat * 2.9 + bell(rnd) * spread],
    r: [rnd() * 3, rnd() * 3, rnd() * 3],
    s: [0.13, 0.018, 0.09],
    hot: g === 4 ? 1 : 0,
  }
}

/** 7. Auctionize: two services and the token between them. */
const services: Shape = (i) => {
  const block = (k: number, nx: number, ny: number, nz: number, cx: number, d: number): Row => ({
    p: [
      ((k % nx) - (nx - 1) / 2) * d + cx,
      ((Math.floor(k / nx) % ny) - (ny - 1) / 2) * d,
      (Math.floor(k / (nx * ny)) - (nz - 1) / 2) * d,
    ],
    s: [d * 0.84, d * 0.84, d * 0.84],
  })
  if (i < 1200) return block(i, 10, 12, 10, -3, 0.2)
  if (i < 4600) return block(i - 1200, 17, 20, 10, 2.1, 0.2)
  const k = i - 4600
  return { p: [-1.9 + (k % 40) * 0.055, (Math.floor(k / 40) - 4.5) * 0.045, 0], s: [0.045, 0.036, 0.3], hot: 1 }
}

/** 8. Skills: laid out flat and quiet, out of the way of the text. */
const floor: Shape = (i) => {
  const u = i % 100
  const v = Math.floor(i / 100)
  return { p: [(u - 49.5) * 0.4, -3.2, (v - 40) * 0.5], s: [0.3, 0.02, 0.06] }
}

/** 9. Contact: an envelope. */
const envelope: Shape = (i) => {
  const u = (i % 100) / 99
  const v = Math.floor(i / 100) / 49
  const flap = 1 - v < 0.62 * (1 - Math.abs(u - 0.5) * 2)
  const edge = Math.abs(1 - v - 0.62 * (1 - Math.abs(u - 0.5) * 2)) < 0.022
  return {
    p: [(u - 0.5) * 7.4, (v - 0.5) * 4.6, flap ? 0.3 - (1 - v) * 0.1 : 0],
    s: [0.0755, 0.0945, edge ? 0.34 : 0.1],
    hot: edge ? 1 : 0,
  }
}

const SHAPES = [sheet, dial, index, pages, grid, upload, vectors, services, floor, envelope]
export const SHAPE_COUNT = SHAPES.length

const seeds = rng(9)
const seed = Float32Array.from({ length: COUNT }, () => seeds())

/** One shape as three vertex attributes: place + hot, tilt, size + seed. */
export function packShape(k: number) {
  const place = new Float32Array(COUNT * 4)
  const tilt = new Float32Array(COUNT * 4)
  const size = new Float32Array(COUNT * 4)
  const e = new Euler()
  const q = new Quaternion()
  const rnd = rng(k + 1)
  for (let i = 0; i < COUNT; i++) {
    const { p, r, s, hot = 0, raw } = SHAPES[k](i, rnd)
    if (r) q.setFromEuler(e.set(r[0], r[1], r[2]))
    else q.identity()
    place.set([p[0], p[1], p[2], hot], i * 4)
    tilt.set(raw ? [raw[0], raw[1], 0, 1] : [q.x, q.y, q.z, q.w], i * 4)
    size.set([s[0], s[1], s[2], seed[i]], i * 4)
  }
  return { place, tilt, size }
}
