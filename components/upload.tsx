'use client'

import { useEffect, useState } from 'react'
import type { How } from '@/lib/content'
import { Card, t } from './card'

const uploads = [['INV-2041', '12 March'], ['INV-2042', '12 March'], ['INV-2043', '14 March'], ['INV-2044', '15 March']]

/** Watching the scroll-driven demo, then: asked for a date, given a bad one, checking a good one, clean, saved. */
type Stage = 'watch' | 'missing' | 'wrong' | 'checking' | 'clean' | 'saved'
const says: Record<Stage, string> = {
  watch: 'All 4 rows clean. Saved to the live table.',
  missing: 'Row 3 has no date. Pick one to fix it.',
  wrong: 'June has 30 days. Pick another date.',
  checking: 'Checking row 3 again.',
  clean: 'All 4 rows are clean. Ready to save.',
  saved: 'Saved. No bad row got through.',
}

/** One row is missing its date. Visitors can fix it, or try to get a bad one through. */
export function Upload({ how }: { how: How }) {
  const [stage, setStage] = useState<Stage>('watch')
  const [nudge, setNudge] = useState(false)
  const live = stage !== 'watch'
  const fixed = stage === 'clean' || stage === 'saved'

  useEffect(() => {
    if (stage !== 'checking') return
    const timer = setTimeout(() => setStage('clean'), 700)
    return () => clearTimeout(timer)
  }, [stage])

  const start = () => { setNudge(false); setStage('missing') }
  const save = () => (fixed ? setStage('saved') : setNudge(true))
  const pick = (date: string) => { setNudge(false); setStage(date === '14 March' ? 'checking' : date ? 'wrong' : 'missing') }

  const button = stage === 'watch' ? ['Fix it yourself', start] as const : stage === 'saved' ? ['Try again', start] as const : ['Save 4 rows', save] as const
  return (
    <Card
      title="invoices.xlsx" how={how} playing={live}
      label={live ? undefined : 'Four rows are checked. One is missing its date, and nothing is saved until it is fixed.'}
      takeaway={nudge ? 'Not saved. Row 3 needs a real date.' : says[stage]}
      action={<button type="button" className={fixed ? 'play js ready' : 'play js'} onClick={button[1]}>{button[0]}</button>}
    >
      <div className="cols head"><span>Invoice</span><span>Date</span><span>Check</span></div>
      {uploads.map(([id, date], i) => {
        const asked = i === 2
        if (live) return (
          <div key={id} className="cols">
            <span>{id}</span>
            {asked ? (
              <select aria-label="Date for INV-2043" autoFocus className={stage === 'missing' || stage === 'wrong' ? 'wrong' : ''}
                value={stage === 'missing' ? '' : stage === 'wrong' ? '31 June' : date} disabled={stage === 'saved'} onChange={(e) => pick(e.target.value)}>
                <option value="">Pick date</option><option>14 March</option><option>31 June</option>
              </select>
            ) : <span>{date}</span>}
            <span className="state">
              {!asked ? <em className="ok">Valid</em> : fixed ? <em className="ok">Fixed</em> : stage === 'checking' ? <em>Checking</em> : <em className="no">Fix date</em>}
            </span>
          </div>
        )
        return (
          <div key={id} className="cols t" style={t(0.05 + i * 0.09, 0.12 + i * 0.09)}>
            <span>{id}</span>
            {asked
              ? <span className="state left"><em className="blank">Missing</em><em className="fixed t" style={t(0.62, 0.625)}>{date}</em></span>
              : <span>{date}</span>}
            <span className="state">
              <em className="s0">Checking</em>
              {asked
                ? <><em className="bad">Fix date</em><em className="fixed t" style={t(0.68, 0.685)}>Fixed</em></>
                : <em className="s2">Valid</em>}
            </span>
          </div>
        )
      })}
    </Card>
  )
}
