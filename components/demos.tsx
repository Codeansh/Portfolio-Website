import type { ReactNode } from 'react'
import { vars } from '@/lib/vars'

/**
 * A small working picture of each system. Scroll progress arrives as --a (0 to 1) on the
 * section, and CSS does the rest: an element with class "t" gets its own --x, running
 * 0 to 1 between --from and --to. Without scripts or with reduced motion --a is 1, so
 * every demo shows its finished state.
 */
const t = (from: number, to: number, extra?: Parameters<typeof vars>[0]) => vars({ '--from': from, '--to': to, ...extra })

type CardProps = {
  title: string
  /** What the moving parts show, for screen readers. */
  label: string
  /** The one thing to remember. Arrives last. */
  takeaway: string
  children: ReactNode
}

/** Every card has the same three parts: what it is, the system at work, and what to take from it. */
function Card({ title, label, takeaway, children }: CardProps) {
  return (
    <div className="demo rv" role="img" aria-label={`${label} ${takeaway}`}>
      <p className="top"><b>{title}</b><span>Sample data</span></p>
      <div className="body">{children}</div>
      <p className="takeaway t" style={t(0.86, 0.95)}>{takeaway}</p>
    </div>
  )
}

const reports = [
  ['Daily sales', 'Every day', 0, 0.35],
  ['Inventory', 'Every Monday', 0.12, 0.5],
  ['Vendor spend', 'Resumed today', 0.25, 0.75],
  ['Month end', 'Runs once', 0.42, 0.84],
] as const

function Scheduler() {
  return (
    <Card title="Today’s reports" takeaway="4 of 4 delivered. Nobody pressed run." label="Four reports on different schedules run by themselves. One fails and tries again.">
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

function Autocomplete() {
  return (
    <Card title="Filter by city" takeaway="Goes straight to M. Skips every other letter." label="As the letters m and u are typed, the list narrows to the three cities that start with Mu.">
      <p className="field">
        <span className="key t" style={t(0.08, 0.1)}>M</span><span className="key t" style={t(0.46, 0.48)}>u</span><i />
      </p>
      <div className="shelf" aria-hidden="true">
        {Array.from('JKLMNOPQ').map((c) => <span key={c} className={c === 'M' ? 'open t' : ''} style={c === 'M' ? t(0.1, 0.18) : undefined}>{c}</span>)}
      </div>
      <div className="list">
        {cities.map((c, i) => (
          <div key={c} className="t" style={t(0.18 + i * 0.05, 0.26 + i * 0.05)}>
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

function Previews() {
  return (
    <Card title="Orders, all regions" takeaway="Check the first page before running the full report." label="The first 1,000 of 10 million rows appear for checking. The cached version loads in half the time.">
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

function Grid() {
  return (
    <Card title="Revenue by region" takeaway="Same table, fewer trips to the database." label="Four shuffled rows slide into order from highest to lowest revenue.">
      <div className="ranked head"><span>Region</span><span>High to low</span><span>₹ lakh</span></div>
      <div className="sort">
        {regions.map(([name, v, start], i) => (
          <div key={name} className="ranked t" style={t(0.12 + i * 0.09, 0.5 + i * 0.09, { '--shift': start - i })}>
            <span>{name}</span><span className="bar"><i style={{ width: `${v}%` }} /></span><b>{v}</b>
          </div>
        ))}
      </div>
    </Card>
  )
}

const uploads = [['INV-2041', '12 March'], ['INV-2042', '12 March'], ['INV-2043', '14 March'], ['INV-2044', '15 March']]

function Upload() {
  return (
    <Card title="invoices.xlsx" takeaway="All 4 rows clean. Saved to the live table." label="Four rows are checked. One is missing its date, and nothing is saved until it is fixed.">
      <div className="cols head"><span>Invoice</span><span>Date</span><span>Check</span></div>
      {uploads.map(([id, date], i) => (
        <div key={id} className="cols t" style={t(0.05 + i * 0.09, 0.12 + i * 0.09)}>
          <span>{id}</span>
          {i === 2
            ? <span className="state left"><em className="blank">Missing</em><em className="fixed t" style={t(0.62, 0.625)}>{date}</em></span>
            : <span>{date}</span>}
          <span className="state">
            <em className="s0">Checking</em>
            {i === 2
              ? <><em className="bad">Fix date</em><em className="fixed t" style={t(0.68, 0.685)}>Fixed</em></>
              : <em className="s2">Valid</em>}
          </span>
        </div>
      ))}
    </Card>
  )
}

const answer = 'Create a new key, deploy it, then revoke the old one.'.split(' ')

function Answers() {
  return (
    <Card title="Ask the docs" takeaway="Every answer links to the passage it came from." label="Someone asks how to rotate an API key. The answer appears, followed by the passage it came from.">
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

const bids = [['Bidder 12', '₹4,200'], ['Bidder 7', '₹4,650'], ['Bidder 31', '₹5,400']]

function Auction() {
  return (
    <Card title="Vintage camera" takeaway="Sold to Bidder 31 for ₹5,400." label="Three bids arrive, each higher than the last. The auctioneer calls going once, going twice.">
      <div className="bids">
        {bids.map(([who, amount], i) => (
          <div key={who} className="t" style={t(0.04 + i * 0.18, 0.14 + i * 0.18)}><span>{who}</span><b>{amount}</b></div>
        ))}
      </div>
      <p className="calls">
        <span className="t" style={t(0.58, 0.62)}>Going once</span>
        <span className="t" style={t(0.69, 0.73)}>Going twice</span>
        <span className="t sold" style={t(0.82, 0.86)}>Sold</span>
      </p>
    </Card>
  )
}

/** Keyed by the ids in lib/content.ts. */
export const demos: Record<string, () => JSX.Element> = {
  scheduler: Scheduler,
  autocomplete: Autocomplete,
  previews: Previews,
  'data-grid': Grid,
  'bulk-upload': Upload,
  'docs-qa': Answers,
  auctionize: Auction,
}
