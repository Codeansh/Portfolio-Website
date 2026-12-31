'use client'

import { type ReactNode, useId, useState } from 'react'
import type { How } from '@/lib/content'
import { vars } from '@/lib/vars'

/**
 * Scroll progress arrives as --a (0 to 1) on the section, and CSS does the rest: an element
 * with class "t" gets its own --x, running 0 to 1 between --from and --to. Without scripts or
 * with reduced motion --a is 1, so every demo shows its finished state.
 */
export const t = (from: number, to: number, extra?: Parameters<typeof vars>[0]) => vars({ '--from': from, '--to': to, ...extra })

type CardProps = {
  title: string
  /** What the moving parts show, for screen readers. Leave it out once a visitor is playing. */
  label?: string
  /** The one thing to remember. Arrives last. */
  takeaway: string
  /** Set while a visitor is playing: the last line then answers what they do. */
  playing?: boolean
  how: How
  children: ReactNode
  /** Controls, kept outside the picture so they can be reached. */
  action?: ReactNode
}

/** The front is what it is, the system at work, and what to take from it. The back is how it was built. */
export function Card({ title, label, takeaway, playing, how, children, action }: CardProps) {
  const [turned, setTurned] = useState(false)
  const back = useId()
  return (
    // An attribute, not a class: the scroll reveal adds its own class, and React would wipe it.
    <div className="demo rv" data-turned={turned || undefined}>
      <div className="side">
        <p className="top"><b>{title}</b><span>Sample data</span></p>
        <div className="body">
          <div role={label ? 'img' : undefined} aria-label={label}>{children}</div>
          {action}
        </div>
        <p className="takeaway t" style={playing ? vars({ '--x': 1 }) : t(0.86, 0.95)} aria-live="polite">{takeaway}</p>
      </div>
      <div className="side back" id={back}>
        <p className="top"><b>How it works</b><span>{title}</span></p>
        <ol className="flow">
          {how.steps.map(([name, does]) => <li key={name}><b>{name}</b><span>{does}</span></li>)}
        </ol>
        <p className="takeaway" style={vars({ '--x': 1 })}>{how.why}</p>
      </div>
      <button type="button" className="turn js" aria-expanded={turned} aria-controls={back} onClick={() => setTurned(!turned)}>
        {turned ? 'Back' : 'How it works'}
      </button>
    </div>
  )
}
