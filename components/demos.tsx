'use client'

import type { How } from '@/lib/content'
import { Auction } from './auction'
import { Card, t } from './card'
import { Upload } from './upload'

/* A small working picture of each system. How they move is explained in card.tsx. */
type DemoProps = { how: How }

const reports = [
  ['Daily sales', 'Every day', 0, 0.35],
  ['Inventory', 'Every Monday', 0.12, 0.5],
  ['Vendor spend', 'Resumed today', 0.25, 0.75],
  ['Month end', 'Runs once', 0.42, 0.84],
] as const

function Scheduler({ how }: DemoProps) {
  return (
    <Card how={how} title="Today’s reports" takeaway="4 of 4 delivered. Nobody pressed run." label="Four reports on different schedules run by themselves. One fails and tries again.">
      {reports.map(([name, when, from, to], i) => (
        <div key={name} className="run t" style={t(from, to)}>
          <span className="two"><b>{name}</b><small>{when}</small></span>
          <span className="bar"><i /></span>
          <span className="state">
            <em className="s0">Queued</em><em className="s1">Running</em>{i === 2 && <em className="again">Retrying</em>}<em className="s2">Delivered</em>
          </span>
        </div>
      ))}
    </Card>
  )
}

const cities = ['Madurai', 'Mumbai', 'Munnar', 'Muzaffarpur']

function Autocomplete({ how }: DemoProps) {
  return (
    <Card how={how} title="Filter by city" takeaway="Goes straight to M. Skips every other letter." label="As the letters m and u are typed, the list narrows to the three cities that start with Mu.">
      <p className="field">
        <span className="key t" style={t(0.08, 0.1)}>M</span><span className="key t" style={t(0.46, 0.48)}>u</span><i />
      </p>
      <div className="shelf" aria-hidden="true">
        {Array.from('JKLMNOPQ').map((c) => <span key={c} className={c === 'M' ? 'open t' : ''} style={c === 'M' ? t(0.1, 0.18) : undefined}>{c}</span>)}
      </div>
      <div className="list">
        {cities.map((c, i) => (
          <div key={c} className="t" style={t(-1, -0.9)}>
            {c.startsWith('Mu')
              ? <span><mark className="t" style={t(0.5, 0.56)}>Mu</mark>{c.slice(2)}</span>
              : <span className="gone t" style={t(0.5, 0.6)}>{c}</span>}
          </div>
        ))}
        <p className="note t" style={t(0.62, 0.7)}>3 matches</p>
      </div>
    </Card>
  )
}

const orders = [['10001', 'North', '₹18,200'], ['10002', 'West', '₹42,750'], ['10003', 'South', '₹9,400']]

function Previews({ how }: DemoProps) {
  return (
    <Card how={how} title="Orders, all regions" takeaway="Check the first page before running the full report." label="The first 1,000 of 10 million rows appear for checking. The cached version loads in half the time.">
      <div className="cols head"><span>Order</span><span>Region</span><span>Amount</span></div>
      {orders.map(([id, region, amount], i) => (
        <div key={id} className="cols fill t" style={t(0.08 + i * 0.09, 0.2 + i * 0.09)}><span>{id}</span><span>{region}</span><b>{amount}</b></div>
      ))}
      <p className="note">Rows 1 to 1,000 of 10 million</p>
      <div className="race t" style={t(0.1, 0.84)}><span>Without cache</span><span className="bar"><i /></span></div>
      <div className="race now t" style={t(0.1, 0.47)}><span>With cache</span><span className="bar"><i /></span></div>
    </Card>
  )
}

/** Region, revenue in lakhs, and the position each row starts in. The array order is the sorted order. */
const regions = [['West', 96, 3], ['North', 81, 1], ['South', 64, 2], ['East', 47, 0]] as const

function Grid({ how }: DemoProps) {
  return (
    <Card how={how} title="Revenue by region" takeaway="Same table, fewer trips to the database." label="Four shuffled rows slide into order from highest to lowest revenue.">
      <div className="ranked head"><span>Region</span><span>High to low</span><span>₹ lakh</span></div>
      <div className="sort">
        {regions.map(([name, v, start], i) => (
          <div key={name} className="ranked t" style={t(0.3, 0.301, { '--shift': start - i })}>
            <span>{name}</span><span className="bar"><i style={{ width: `${v}%` }} /></span><b>{v}</b>
          </div>
        ))}
      </div>
    </Card>
  )
}

const answer = 'Create a new key, deploy it, then revoke the old one.'.split(' ')

function Answers({ how }: DemoProps) {
  return (
    <Card how={how} title="Ask the docs" takeaway="Every answer links to the passage it came from." label="Someone asks how to rotate an API key. The answer appears, followed by the passage it came from.">
      <p className="ask">How do I rotate an API key?</p>
      <p className="answer">
        {answer.map((w, i) => <span key={i} className="t" style={t(0.08 + i * 0.04, 0.12 + i * 0.04)}>{w} </span>)}
        <sup className="t" style={t(0.56, 0.6)}>1</sup>
      </p>
      <div className="source t" style={t(0.6, 0.74)}>
        <b><sup>1</sup> Security guide, Key rotation</b>
        <span>“Deploy the new key first. <mark>Revoke the old key last.</mark>”</span>
      </div>
    </Card>
  )
}

/** Keyed by the ids in lib/content.ts. */
const demos: Record<string, (props: DemoProps) => JSX.Element> = {
  scheduler: Scheduler,
  autocomplete: Autocomplete,
  previews: Previews,
  'data-grid': Grid,
  'bulk-upload': Upload,
  'docs-qa': Answers,
  auctionize: Auction,
}

export function Demo({ id, how }: DemoProps & { id: string }) {
  const Picture = demos[id]
  return <Picture how={how} />
}
