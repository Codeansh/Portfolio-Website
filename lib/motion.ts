import type { Progress } from './scene'
import { clamp } from './scene/math'

/** Page motion outside the 3D layer. Each function starts one behaviour and returns how to stop it. */
type Stop = () => void

const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector))
/** Phones and tall windows get the stacked layout, see styles/responsive.css. */
const isTall = () => window.innerWidth / window.innerHeight < 0.9
/** Skip work for anything more than a screen away. */
const isFar = (r: DOMRect) => r.bottom < -window.innerHeight || r.top > window.innerHeight * 2

/** Adds .in to each .rv element once, a little before it is needed. */
export function revealOnScroll(): Stop {
  const observer = (bottom: number) => new IntersectionObserver(
    (list, self) => list.forEach((x) => {
      if (!x.isIntersecting) return
      x.target.classList.add('in')
      self.unobserve(x.target)
    }),
    { rootMargin: `0px 0px -${bottom}% 0px` }
  )
  const soon = observer(12)
  // Panel text waits until the rows have cleared the way.
  const held = observer(isTall() ? 12 : 48)
  all('.rv').forEach((el) => (el.classList.contains('copy') ? held : soon).observe(el))
  return () => { soon.disconnect(); held.disconnect() }
}

/** Marks the links to the section on screen, in the header and the system index. */
export function markCurrentLinks(): Stop {
  const links = all('[data-spy]')
  const observer = new IntersectionObserver(
    (list) => list.forEach((x) => {
      links.filter((l) => l.dataset.spy === x.target.id).forEach((l) => {
        if (!x.isIntersecting) return l.removeAttribute('aria-current')
        // Where two sections meet both count as on screen. Only the newer one is marked.
        links.filter((o) => o.parentElement === l.parentElement).forEach((o) => o.removeAttribute('aria-current'))
        l.setAttribute('aria-current', 'true')
      })
    }),
    { rootMargin: '-50% 0px -50% 0px' }
  )
  new Set(links.map((l) => l.dataset.spy!)).forEach((id) => {
    const el = document.getElementById(id)
    if (el) observer.observe(el)
  })
  return () => observer.disconnect()
}

/** The list of systems shows only while one of them holds the screen, so it never crosses other content. */
export function showIndex(): Stop {
  const index = document.querySelector('.index')
  const steps = all('#work .step')
  const update = () => {
    const vh = window.innerHeight
    const held = steps.some((el) => {
      const r = el.getBoundingClientRect()
      return r.top < vh * 0.04 && r.bottom > vh * 0.97
    })
    index?.classList.toggle('on', held)
  }
  update()
  window.addEventListener('scroll', update, { passive: true })
  return () => window.removeEventListener('scroll', update)
}

/**
 * Sections name the shape they want with data-shape. Between two of them the rows travel,
 * and within one, `act` tells its scene how far through we have read.
 */
export function createProgress(): () => Progress {
  const marks = all('[data-shape]')
  const state: Progress = { at: 0, act: marks.map(() => 0), space: null }
  const stacked = createStackedProgress(marks, state)
  return () => {
    if (isTall()) return stacked()
    state.space = null
    const vh = window.innerHeight
    const mid = vh * 0.5
    let last = 0
    let lastY = -Infinity
    let found = false
    marks.forEach((el, k) => {
      const r = el.getBoundingClientRect()
      // Tall sections settle soon after they arrive and let go just before they leave.
      const reach = Math.min(r.height / 2, vh * 0.6)
      const start = r.top + reach
      const end = r.bottom - reach
      state.act[k] = clamp((mid - start + vh * 0.32) / (end - start + vh * 0.64))
      if (!found && start > mid) {
        const f = (mid - lastY) / (start - lastY)
        // Hold each shape while its text is being read.
        state.at = lastY === -Infinity ? k : last + (k - last) * clamp((f - 0.27) / 0.46)
        found = true
      } else if (!found && end > mid) {
        state.at = k
        found = true
      }
      last = k
      lastY = end
    })
    if (!found) state.at = last
    return state
  }
}

/**
 * The stacked layout leaves a space above each section's text (below it on the first
 * screen, where the name and headline come first), and the picture scrolls along inside it. That way it never sits behind words.
 */
function createStackedProgress(marks: HTMLElement[], state: Progress): () => Progress {
  const intro = document.querySelector('.hero .actions')
  const foot = document.querySelector('.hero .foot')
  return () => {
    const vh = window.innerHeight
    state.at = 0
    let total = 0
    let y = 0
    let height = 0
    let nearest = -Infinity
    let next = { y: 0, height: vh / 2 }
    marks.forEach((el, k) => {
      const first = k === 0 && intro && foot
      const top = first ? intro.getBoundingClientRect().bottom : el.getBoundingClientRect().top
      const bottom = (first ? foot : el.firstElementChild!).getBoundingClientRect().top
      const centre = (top + bottom) / 2
      // The rows form this shape as its space scrolls into view, then play it on the way up.
      if (k > 0 && top < vh) state.at = k - 1 + clamp((vh - top) / (vh * 0.55))
      state.act[k] = clamp((vh * 0.8 - centre) / (vh * 0.5))

      // Sections without a real space, like skills, show no picture.
      if (bottom - top < vh * 0.2) return
      const visible = Math.min(bottom, vh) - Math.max(top, 0)
      if (visible > 0) {
        total += visible
        y += centre * visible
        height += (bottom - top) * visible
      }
      if (visible > nearest) {
        nearest = visible
        next = { y: centre, height: bottom - top }
      }
    })
    // With two spaces on screen, move from one to the other as they trade places.
    state.space = total > 0 ? { y: y / total, height: height / total } : next
    return state
  }
}

/** Turns scroll position into the CSS variables that drive the headline, the statement and the demos. */
export function playOnScroll(): Stop {
  const hero = document.querySelector<HTMLElement>('.hero')
  const scrubs = all('[data-scrub]')
  const steps = all('.step').map((el) => ({
    el,
    demo: el.querySelector<HTMLElement>('.demo')!,
    tab: document.querySelector<HTMLElement>(`.index [data-spy="${el.id}"]`),
  }))

  const update = () => {
    const vh = window.innerHeight
    const tall = isTall()
    const scrolled = window.scrollY
    // Measure everything before changing anything, so the browser lays the page out once.
    const stepBoxes = steps.map(({ el, demo }) => (tall ? demo : el).getBoundingClientRect())
    const scrubBoxes = scrubs.map((el) => el.getBoundingClientRect())

    if (scrolled < vh * 1.2) hero?.style.setProperty('--go', tall ? '0' : (scrolled / vh).toFixed(4))

    steps.forEach(({ el, tab }, i) => {
      const r = stepBoxes[i]
      if (isFar(r)) return
      const played = clamp(tall ? (vh * 0.85 - r.top) / (vh * 0.45) : (vh * 0.1 - r.top) / Math.max(1, (r.height - vh) * 0.88)).toFixed(4)
      el.style.setProperty('--a', played)
      tab?.style.setProperty('--a', played)
      // Text bows out as its panel leaves, so the rows have the screen to themselves.
      el.style.setProperty('--stay', tall ? '1' : clamp((r.bottom / vh - 0.6) / 0.35).toFixed(3))
    })

    scrubs.forEach((el, i) => {
      const r = scrubBoxes[i]
      if (isFar(r)) return
      el.style.setProperty('--p', String(clamp((vh * 0.86 - r.top) / (vh * 0.36 + r.height), 0, 1.05)))
    })
  }
  update()
  window.addEventListener('scroll', update, { passive: true })
  return () => window.removeEventListener('scroll', update)
}

/** Demo cards tilt a little towards the cursor. */
export function tiltCards(): Stop {
  const cards = all('.demo')
  const tilt = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    cards.forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      el.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) / window.innerWidth).toFixed(3))
      el.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) / window.innerHeight).toFixed(3))
    })
  }
  window.addEventListener('pointermove', tilt, { passive: true })
  return () => window.removeEventListener('pointermove', tilt)
}

let glide: ((y: number) => void) | undefined
/** Scrolls the page, eased when the wheel is. */
export const scrollToY = (y: number) => (glide ? glide(y) : window.scrollTo({ top: y }))

/** Eased wheel scrolling. Direction and distance stay the reader's own. */
export function easeWheel(): Stop {
  let stopped = false
  let stop: Stop | undefined
  import('lenis')
    .then(({ default: Lenis }) => {
      if (stopped) return
      const lenis = new Lenis({ lerp: 0.12, anchors: true, autoRaf: true })
      glide = (y) => lenis.scrollTo(y)
      stop = () => { glide = undefined; lenis.destroy() }
    })
    .catch(() => { /* Native scrolling is fine. */ })
  return () => { stopped = true; stop?.() }
}
