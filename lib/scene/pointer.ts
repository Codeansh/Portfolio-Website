import type { Vector3 } from 'three'
import { damp } from './math'

const IDLE_AFTER = 1800

/** Follows the cursor, or a finger, in screen space (-1 to 1), eased. `on` fades to 0 when it rests. */
export function createPointer(onClick: (x: number, y: number) => void) {
  const target = { x: 0, y: 0, seen: 0 }
  const pointer = { x: 0, y: 0, on: 0 }
  const place = (e: { clientX: number; clientY: number }) => [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2] as const

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    ;[target.x, target.y] = place(e)
    target.seen = performance.now()
  }
  // Touch events rather than pointer events, because those stop once the page starts to scroll.
  const touch = (e: TouchEvent) => {
    ;[target.x, target.y] = place(e.touches[0])
    target.seen = performance.now()
    // A new touch starts where the finger lands instead of gliding over from the last one.
    if (e.type === 'touchstart' && pointer.on < 0.1) [pointer.x, pointer.y] = [target.x, target.y]
  }
  const lift = () => { target.seen = 0 }
  const click = (e: MouseEvent) => {
    // Keyboard "clicks" have no position.
    if (e.clientX || e.clientY) onClick(...place(e))
  }
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('touchstart', touch, { passive: true })
  window.addEventListener('touchmove', touch, { passive: true })
  window.addEventListener('touchend', lift)
  window.addEventListener('touchcancel', lift)
  window.addEventListener('click', click)

  return {
    pointer,
    update(now: number, dt: number, still: boolean) {
      const active = !still && target.seen > 0 && now - target.seen < IDLE_AFTER
      pointer.x = damp(pointer.x, target.x, 7, dt)
      pointer.y = damp(pointer.y, target.y, 7, dt)
      pointer.on = damp(pointer.on, active ? 1 : 0, active ? 8 : 3, dt)
    },
    writeTo: (v: Vector3) => v.set(pointer.x, pointer.y, pointer.on),
    dispose() {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('touchstart', touch)
      window.removeEventListener('touchmove', touch)
      window.removeEventListener('touchend', lift)
      window.removeEventListener('touchcancel', lift)
      window.removeEventListener('click', click)
    },
  }
}
