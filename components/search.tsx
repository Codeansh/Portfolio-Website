'use client'

import { type KeyboardEvent, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { EMAIL } from '@/lib/content'
import { clearFound, jumpTo } from '@/lib/jump'
import { type Entry, highlight, light, search } from '@/lib/search'

const OPEN = 'open-search'
const TRY = ['Python', 'AWS', 'SQL', 'caching', 'Docker']

export function SearchButton({ className, label, children }: { className?: string; label?: string; children: ReactNode }) {
  return <button type="button" className={className} aria-label={label} onClick={() => window.dispatchEvent(new Event(OPEN))}>{children}</button>
}

/** A search box over the page. The rows behind it light up as you type. */
export function SearchDialog() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<{ matches: Entry[]; ms: number }>({ matches: [], ms: 0 })

  const type = (text: string) => {
    const start = performance.now()
    const matches = search(text)
    setFound({ matches, ms: performance.now() - start })
    setQuery(text)
    light(text, matches)
  }

  useEffect(() => {
    const open = () => {
      if (!dialog.current || dialog.current.open) return
      clearFound()
      type('')
      dialog.current.showModal()
    }
    const key = (e: globalThis.KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.matches('input, select, textarea')
      if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener(OPEN, open)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener(OPEN, open)
      window.removeEventListener('keydown', key)
      light('', [])
    }
  }, [])

  const pick = (e: MouseEvent, entry: Entry) => {
    // Opening a result in a new tab stays an ordinary link.
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    // Keeps the smooth scroller from also following the link.
    e.stopPropagation()
    dialog.current?.close()
    jumpTo(entry, query)
  }
  const links = () => Array.from(list.current?.querySelectorAll('a') ?? [])
  const arrows = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!step) return
    const all = links()
    const to = all.indexOf(document.activeElement as HTMLAnchorElement) + step
    e.preventDefault()
    if (to < 0) input.current?.focus()
    else all[to]?.focus()
  }

  const { matches, ms } = found
  const asked = query.trim()
  const count = `${matches.length} ${matches.length === 1 ? 'match' : 'matches'} in ${ms < 1 ? 'under 1 ms' : `${Math.round(ms)} ms`}`

  return (
    <dialog
      ref={dialog}
      className="search"
      aria-label="Search my work"
      onKeyDown={arrows}
      onClose={() => light('', [])}
      onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}
    >
      <form className="ask-box" role="search" onSubmit={(e) => { e.preventDefault(); links()[0]?.click() }}>
        <input
          ref={input} type="text" inputMode="search" value={query} onChange={(e) => type(e.target.value)}
          placeholder="Try a skill, like Python" aria-label="Search by skill, tool or topic" autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go"
        />
        <button type="button" onClick={() => dialog.current?.close()}>Close</button>
      </form>
      {!asked && (
        <p className="tries">{TRY.map((t) => <button key={t} type="button" onClick={() => { type(t); input.current?.focus() }}>{t}</button>)}</p>
      )}
      <p className="count" role="status">
        {!asked ? 'Matching rows light up as you type.' : matches.length ? count : <>Nothing here for “{asked}”. <a href={`mailto:${EMAIL}`}>Email me and ask</a></>}
      </p>
      {matches.length > 0 && (
        <ul ref={list} data-lenis-prevent>
          {matches.map((e) => (
            <li key={e.id}>
              <a href={e.href} onClick={(event) => pick(event, e)}>
                <b>{e.name}</b>
                <span>{highlight(e.detail, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : p.text))}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  )
}
