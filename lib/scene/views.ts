/** Each mood is a page background, a row colour, an accent and a tint for shaded sides. Text colour follows in CSS. */
export const MOODS = {
  day: { bg: '#e6eaf1', row: '#3f5dff', hot: '#ff4d1f', shade: '#5a5aa8' },
  night: { bg: '#0a0f2b', row: '#8098ff', hot: '#ff6136', shade: '#3a3f8f' },
  dusk: { bg: '#e6eaf1', row: '#d3daea', hot: '#ff4d1f', shade: '#c4c8e0' },
  signal: { bg: '#ff4d1f', row: '#ffffff', hot: '#0d1433', shade: '#ffc2ae' },
}
export type Mood = keyof typeof MOODS

type View = { from: [number, number, number]; to: [number, number, number]; side: number; zoom: number; mood: Mood }

/** Where the camera stands for each shape, in the order of shapes.ts.
 * `side` slides the picture right (or left, if negative) by that share of the screen, leaving room for text. */
export const VIEWS: View[] = [
  { from: [-7.5, 6.4, 9], to: [0, -0.2, 0], side: 0.31, zoom: 1.5, mood: 'day' },
  { from: [-3.5, -5.4, 12.2], to: [0, 0, 0], side: 0.25, zoom: 1.34, mood: 'night' },
  { from: [-5, 4.8, 13.8], to: [0, 0.2, 0.6], side: -0.25, zoom: 1.32, mood: 'night' },
  { from: [-6, 3, 13], to: [0, 0, 0], side: 0.24, zoom: 1.26, mood: 'night' },
  { from: [5, 7, 12.2], to: [0, 0.2, 0], side: -0.27, zoom: 1.5, mood: 'night' },
  { from: [-4.5, 3.8, 14.5], to: [0, -0.8, 0], side: 0.26, zoom: 1.26, mood: 'night' },
  { from: [0, 2.4, 14], to: [0, 0, 0], side: -0.24, zoom: 1.1, mood: 'day' },
  { from: [-5, 5, 13], to: [-0.2, 0, 0], side: 0.25, zoom: 1.16, mood: 'day' },
  { from: [0, 2, 12], to: [0, -0.8, 0], side: 0, zoom: 1, mood: 'dusk' },
  { from: [-3.6, -1.6, 12.4], to: [0, 0, 0], side: 0.25, zoom: 1.32, mood: 'signal' },
]
