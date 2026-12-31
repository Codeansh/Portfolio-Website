export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Eases a 0 to 1 value at both ends. */
export const smooth = (t: number) => t * t * (3 - 2 * t)
/** Moves a towards b at the same pace whatever the frame rate. */
export const damp = (a: number, b: number, speed: number, dt: number) => b + (a - b) * Math.exp(-speed * dt)
