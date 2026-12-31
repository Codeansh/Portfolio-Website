import { Color, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three'
import { clamp, damp, mix, smooth } from './math'
import { createPointer } from './pointer'
import { createRows } from './rows'
import { SHAPE_COUNT } from './shapes'
import { MOODS, VIEWS, type Mood } from './views'

/** `at` is the scroll position in shapes (2.5 = halfway from 2 to 3); `act[k]` is how far through section k we are. */
export type Progress = {
  at: number
  act: number[]
  /** Stacked layout only: the space the picture has, as its centre on screen and its height in pixels. */
  space: { y: number; height: number } | null
}
export type RowsScene = { dispose: () => void }

/** The opening, in seconds: rows arrive as a word, hold it, then melt into the table. */
const ARRIVE = 1.5
const HOLD_UNTIL = 2.6
const MELT = 1.5
const OPENING = HOLD_UNTIL + MELT
const CAMERA_SETTLES = 2.2
const WORD = 'SHIVANSH'
const RIPPLE_EVERY = 5.5
/** How far the table scrolls with the first screen, in screens. The numbers under it have faded by then. */
const RIDE = 0.38
/** From here on, sections are plain text: no demo, no opening move. */
const LAST_PANEL = 7

// Colours are used as written, so the canvas and the CSS match exactly.
const tone = (c: string) => new Color().setStyle(c, 'srgb-linear')
const PALETTE = Object.fromEntries(
  Object.entries(MOODS).map(([k, m]) => [k, { bg: tone(m.bg), row: tone(m.row), hot: tone(m.hot), shade: tone(m.shade) }])
) as Record<Mood, { bg: Color; row: Color; hot: Color; shade: Color }>
const INDIGO = tone('#6f7ff5')

export function createScene(
  canvas: HTMLCanvasElement,
  read: () => Progress,
  /** Which runs of rows match a search, or null when nobody is searching. */
  litRuns: () => Float32Array | null,
  /** Called when the background colour changes, so the page can match it. */
  paint: (bg: string, mood: Mood) => void
): RowsScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  // Phone screens pack in more pixels, and the rows are drawn smaller there, so softness shows.
  const phone = window.matchMedia('(pointer: coarse)').matches
  const sharpest = Math.min(window.devicePixelRatio, phone ? 2.5 : 1.5)
  const softest = Math.min(sharpest, phone ? 1.5 : 0.75)
  let ratio = sharpest
  renderer.setPixelRatio(ratio)
  renderer.setClearColor(0, 0)

  const rows = createRows(WORD, getComputedStyle(canvas).fontFamily)
  const { uniforms } = rows
  const scene = new Scene()
  scene.add(rows.mesh)

  const camera = new PerspectiveCamera(34, 1, 0.5, 90)
  let w = 1
  let h = 1
  const resize = () => {
    w = canvas.clientWidth || 1
    h = canvas.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = uniforms.uAspect.value = w / h
    camera.updateProjectionMatrix()
    uniforms.uPixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / (h * ratio)
  }
  resize()
  const watch = new ResizeObserver(resize)
  watch.observe(canvas)

  // Reduced motion: each section shows its finished picture. No flight, no idling.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  const ripple = (x: number, y: number) => uniforms.uPulse.value.set(x, y, 0)
  const { pointer, ...cursor } = createPointer((x, y) => { if (!calm.matches) ripple(x, y) })

  const first = read()
  const act = [...first.act]
  let at = first.at
  let time = 0
  // Only for those who arrive at the top. Anyone who lands further down goes straight in.
  let opened = first.at < 0.02 ? 0 : OPENING
  let lean = 0
  let space = first.space

  /** Ease everything towards where the page is now. */
  const advance = (now: number, dt: number, still: boolean) => {
    const goal = read()
    space = goal.space
    const was = at
    at = still ? Math.round(goal.at) : damp(at, goal.at, 8, dt)
    for (let k = 0; k < act.length; k++) act[k] = still ? 1 : damp(act[k], goal.act[k], 8, dt)
    lean = damp(lean, still ? 0 : clamp((at - was) / dt / 2.2, -1, 1), 5, dt)
    // Scrolling away hurries the opening along.
    opened = still ? OPENING : Math.min(OPENING, opened + dt * (at > 0.02 || window.scrollY > 80 ? 4 : 1))
    if (!still) time += dt
    cursor.update(now, dt, still)

    const lit = litRuns()
    const ease = (from: number, to: number) => (still ? to : damp(from, to, 11, dt))
    uniforms.uFinding.value = ease(uniforms.uFinding.value, lit ? 1 : 0)
    uniforms.uLit.value.forEach((v, run, all) => { all[run] = ease(v, lit?.[run] ?? 0) })

    const pulse = uniforms.uPulse.value
    pulse.z += dt
    if (!still && at < 0.04 && pulse.z > RIPPLE_EVERY) ripple(-0.15, space ? 1 - (space.y / h) * 2 : 0.1)
  }

  const placeRows = (i: number, m: number, still: boolean) => {
    rows.show(i)
    uniforms.uMix.value = m
    uniforms.uActA.value = act[i]
    uniforms.uActB.value = act[i + 1]
    uniforms.uTime.value = still ? 2 : time
    uniforms.uIntro.value = Math.min(1, opened / ARRIVE)
    uniforms.uMelt.value = clamp((opened - HOLD_UNTIL) / MELT)
    cursor.writeTo(uniforms.uMouse.value)
  }

  const from = new Vector3()
  const to = new Vector3()
  const next = new Vector3()
  const placeCamera = (i: number, m: number, still: boolean) => {
    const A = VIEWS[i]
    const B = VIEWS[i + 1]
    const e = smooth(m)
    const passing = Math.sin(m * Math.PI)
    const tall = space !== null
    const settle = 1 - (1 - Math.min(1, opened / CAMERA_SETTLES)) ** 4

    // Fit the picture to its share of the screen, whatever the window shape.
    // The table and the envelope are wide and low, so they need less height than the rest.
    const height = (k: number) => (k === 0 || k === SHAPE_COUNT - 1 ? 0.52 : 0.93)
    const fit = space
      ? Math.max(0.97 / (w / h), (mix(height(i), height(i + 1), e) * h) / space.height)
      : Math.max(1, 1.62 / (w / h))
    // Between shapes the camera moves in close. Leaving the hero, it dives through the table.
    const dive = tall ? 1 : 1 - passing * (i === 0 ? 0.4 : 0.16)
    // Each scene opens close up and pulls back as it plays.
    const near = (k: number) => (still || tall || k === 0 || k > LAST_PANEL ? 1 : 0.84 + 0.16 * smooth(Math.min(1, act[k] / 0.4)))

    from.fromArray(A.from).lerp(next.fromArray(B.from), e)
    to.fromArray(A.to).lerp(next.fromArray(B.to), e)
    from.sub(to).multiplyScalar(fit * mix(A.zoom * near(i), B.zoom * near(i + 1), e) * dive * (1.45 - 0.45 * settle))
    if (!still) {
      // It keeps circling as you read, and leans towards the cursor.
      const yaw = (mix(act[i], act[i + 1], e) - 0.5) * 0.62 + pointer.x * 0.1 + (1 - settle) * 1.1
      const x = from.x * Math.cos(yaw) - from.z * Math.sin(yaw)
      from.z = from.x * Math.sin(yaw) + from.z * Math.cos(yaw)
      from.x = x
      from.y -= pointer.y * 0.7
    }
    const distance = from.length()
    uniforms.uFade.value.set(distance + 2.5, distance + 15)

    camera.position.copy(from).add(to)
    camera.lookAt(to)
    // The picture leans into a fast scroll and rights itself after.
    camera.rotateZ(lean * 0.13)

    // The word keeps the same width on screen wherever the camera is.
    const across = 2 * distance * Math.tan((camera.fov * Math.PI) / 360) * (w / h)
    const width = across * (tall ? 0.86 : 0.29)
    uniforms.uName.value.set(width, width * rows.cell)
    uniforms.uFacing.value.copy(camera.quaternion)

    // Slide the picture aside to leave room for the text. Stacked, it scrolls along in its own space.
    const side = mix(A.side, B.side, e) + (i === 0 ? passing * 0.12 : 0)
    const lift = (k: number) => (k === 0 || k > LAST_PANEL ? 0.02 : 0.08)
    // The table rides up with the first screen, so the numbers below never slide across it.
    const scrolled = window.scrollY / h
    const ride = i === 0 ? (still ? scrolled : Math.min(scrolled, RIDE)) * (1 - e) : 0
    camera.setViewOffset(w, h, space ? 0 : -side * w, space ? h / 2 - space.y : h * (mix(lift(i), lift(i + 1), e) + ride), w, h)
    camera.updateMatrixWorld()
  }

  let painted = ''
  const colour = (i: number, m: number) => {
    const moodA = VIEWS[i].mood
    const moodB = VIEWS[i + 1].mood
    const A = PALETTE[moodA]
    const B = PALETTE[moodB]
    const e = smooth(m)
    uniforms.uRow.value.lerpColors(A.row, B.row, e)
    uniforms.uHot.value.lerpColors(A.hot, B.hot, e)
    uniforms.uShade.value.lerpColors(A.shade, B.shade, e)
    const bg = uniforms.uBg.value.lerpColors(A.bg, B.bg, e)
    // Day and night meet through indigo rather than grey.
    if (moodA !== moodB) bg.lerp(INDIGO, Math.sin(e * Math.PI) * 0.3)
    const css = `rgb(${Math.round(bg.r * 255)} ${Math.round(bg.g * 255)} ${Math.round(bg.b * 255)})`
    if (css !== painted) paint((painted = css), e < 0.5 ? moodA : moodB)
  }

  /**
   * On a slow machine give up sharpness, never smoothness. Some phones hold every page to
   * 30 frames a second to save battery: there a softer picture gains nothing, so put it back.
   */
  let spent = 0
  let frames = 0
  let slowRuns = 0
  let tried: { ratio: number; pace: number } | null = null
  let settled = false
  const sharpen = (value: number) => {
    ratio = value
    renderer.setPixelRatio(ratio)
    resize()
  }
  const keepPace = (seconds: number) => {
    // The opening is busy loading, so it says little about the machine.
    if (settled || opened < OPENING || seconds > 0.2) return
    spent += seconds
    if (++frames < 40) return
    const pace = spent / frames
    spent = frames = 0
    if (tried && pace > tried.pace * 0.85) {
      sharpen(tried.ratio)
      settled = true
      return
    }
    tried = null
    slowRuns = pace > 1 / 50 ? slowRuns + 1 : 0
    if (slowRuns < 2 || ratio <= softest) return
    tried = { ratio, pace }
    slowRuns = 0
    sharpen(Math.max(softest, ratio - 0.5))
  }

  let prev = 0
  renderer.setAnimationLoop((now: number) => {
    const seconds = prev ? (now - prev) / 1000 : 0.016
    prev = now
    const still = calm.matches
    advance(now, Math.min(seconds, 0.05), still)

    // Which two shapes we are between, and how far.
    const i = clamp(Math.floor(at), 0, SHAPE_COUNT - 2)
    let m = clamp(at - i)
    if (m < 0.0015) m = 0
    placeRows(i, m, still)
    placeCamera(i, m, still)
    colour(i, m)
    renderer.render(scene, camera)
    keepPace(seconds)
  })

  return {
    dispose() {
      renderer.setAnimationLoop(null)
      watch.disconnect()
      cursor.dispose()
      rows.dispose()
      renderer.dispose()
    },
  }
}
