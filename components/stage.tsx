'use client'

import { useEffect, useRef } from 'react'
import { createProgress, easeWheel, markCurrentLinks, playOnScroll, revealOnScroll, showIndex, tiltCards } from '@/lib/motion'
import type { RowsScene } from '@/lib/scene'
import { litRuns } from '@/lib/search'

/**
 * The fixed 3D layer, and the switch for all page motion. The page is complete without
 * it: text is server-rendered and this only adds to it.
 */
export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stops = [revealOnScroll(), markCurrentLinks(), showIndex()]
    if (!calm) stops.push(playOnScroll(), tiltCards(), easeWheel())
    root.classList.add('motion')

    let gone = false
    let scene: RowsScene | undefined
    const start = async () => {
      const { createScene } = await import('@/lib/scene')
      if (gone || !canvas.current) return
      scene = createScene(canvas.current, createProgress(), litRuns, (bg, mood) => {
        root.style.setProperty('--bg', bg)
        if (root.dataset.mood !== mood) root.dataset.mood = mood
      })
      root.classList.add('live')
    }
    // Let the text paint first.
    const timer = window.setTimeout(() => {
      start().catch((err) => console.warn('3D unavailable, the page works without it.', err))
    }, 60)

    return () => {
      gone = true
      clearTimeout(timer)
      scene?.dispose()
      stops.forEach((stop) => stop())
      root.classList.remove('motion', 'live')
      root.style.removeProperty('--bg')
      delete root.dataset.mood
    }
  }, [])

  return <canvas ref={canvas} className="stage" aria-hidden="true" />
}
