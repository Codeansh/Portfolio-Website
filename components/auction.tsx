'use client'

import { useEffect, useState } from 'react'
import type { How } from '@/lib/content'
import { vars } from '@/lib/vars'
import { Card, t } from './card'

type Bid = { who: string; amount: number }
const opening: Bid[] = [{ who: 'Bidder 12', amount: 4200 }, { who: 'Bidder 7', amount: 4650 }, { who: 'Bidder 31', amount: 5400 }]
const YOU = 'You'
const RAISE = 500
const calls = ['Going once', 'Going twice', 'Sold']
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

/** The sale plays out as you scroll. Then visitors can bid: they get outbid once, and win if they come back. */
export function Auction({ how }: { how: How }) {
  /** Null until someone bids. `call` is how many of the three calls have been made. */
  const [sale, setSale] = useState<{ bids: Bid[]; call: number } | null>(null)
  const bids = sale?.bids ?? opening
  const top = bids[bids.length - 1]
  const mine = bids.filter((b) => b.who === YOU).length
  const winning = top.who === YOU
  const sold = sale?.call === 3

  // Each bid restarts the calls. A rival answers the first one.
  useEffect(() => {
    if (!sale || sold) return
    const rival = winning && mine === 1 && sale.call === 1
    const timer = setTimeout(() => {
      setSale(rival ? { bids: [...sale.bids, { who: 'Bidder 31', amount: top.amount + 400 }], call: 0 } : { ...sale, call: sale.call + 1 })
    }, winning ? 1100 : 2200)
    return () => clearTimeout(timer)
  }, [sale, sold, winning, mine, top.amount])

  const next = top.amount + RAISE
  const says = !sale || (sold && !winning) ? `Sold to ${top.who} for ${rupees(top.amount)}.`
    : sold ? `Sold to you for ${rupees(top.amount)}. Well played.`
    : winning ? 'You have the top bid.' : 'Bidder 31 has outbid you. Bid again?'

  return (
    <Card
      title="Vintage camera" how={how} playing={sale !== null} takeaway={says}
      label={sale ? undefined : 'Three bids arrive, each higher than the last. The auctioneer calls going once, going twice.'}
      action={
        <button type="button" className="play js" aria-disabled={winning && !sold} onClick={() => {
          if (sold) setSale(null)
          else if (!winning) setSale({ bids: [...bids, { who: YOU, amount: next }], call: 0 })
        }}>
          {sold ? 'Start over' : winning ? 'You’re winning' : `Bid ${rupees(next)}`}
        </button>
      }
    >
      <div className={sale ? 'bids live' : 'bids'}>
        {bids.slice(-3).map((b, i) => (
          <div key={b.amount} className="t" style={sale ? vars({ '--x': 1 }) : t([-1, -1, 0.14][i], [-0.9, -0.9, 0.26][i])}><span>{b.who}</span><b>{rupees(b.amount)}</b></div>
        ))}
      </div>
      <p className={sale ? 'calls live' : 'calls'}>
        {calls.map((c, i) => (
          <span key={c} className={i === 2 ? 't sold' : 't'} style={sale ? vars({ '--x': sale.call > i ? 1 : 0 }) : t([0.58, 0.69, 0.82][i], [0.62, 0.73, 0.86][i])}>{c}</span>
        ))}
      </p>
    </Card>
  )
}
