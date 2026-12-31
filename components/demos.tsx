import type { ReactNode } from 'react'
import { vars } from '@/lib/vars'

/**
 * A small working picture of each system. Scroll progress arrives as --a (0 to 1) on the
 * section, and CSS does the rest: an element with class "t" gets its own --x, running
 * 0 to 1 between --from and --to. Without scripts or with reduced motion --a is 1, so
 * every demo shows its finished state.
 */
const t = (from: number, to: number, extra?: Parameters<typeof vars>[0]) => vars({ '--from': from, '--to': to, ...extra })

function Card({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <div className="demo rv" role="img" aria-label={label}>
      <p className="top"><b>{title}</b><span>Sample data</span></p>
      {children}
    </div>
  )
}

const reports = [['Daily sales', 0, 0.4], ['Inventory', 0.14, 0.6], ['Vendor spend', 0.3, 0.85], ['Month end', 0.5, 0.95]] as const

function Scheduler() {
  return (
    <Card title="Scheduled reports" label="Reports run one after another. One fails, retries by itself, and all four are delivered.">
      {reports.map(([name, from, to], i) => (
        <div key={name} className="run t" style={t(from, to)}>
          <span>{name}</span>
          <span className="bar"><i /></span>
          <span className="state">
            <em className="s0">Queued</em><em className="s1">Running</em>{i === 2 && <em className="again">Retrying</em>}<em className="s2">Delivered</em>
          </span>
        </div>
      ))}
    </Card>
  )
}

/** How many letters of "mumb" each city still matches. */
const cities = [['Madrid', 1], ['Mumbai', 4], ['Munich', 2], ['Milan', 1], ['Muscat', 2]] as const
const typedAt = (n: number) => 0.02 + n * 0.2

function Autocomplete() {
  return (
    <Card title="City" label="As the letters m, u, m, b are typed, the list narrows from five cities to Mumbai.">
      <p className="field">
        {Array.from('Mumb').map((c, i) => <span key={i} className="key t" style={t(typedAt(i), typedAt(i) + 0.02)}>{c}</span>)}<i />
      </p>
      <div className="list">
        {cities.map(([c, n]) => (
          <div key={c} className={n === 4 ? 'hit t' : 'gone t'} style={t(n === 4 ? 0.7 : typedAt(n), n === 4 ? 0.78 : typedAt(n) + 0.08)}><span>{c}</span></div>
        ))}
      </div>
    </Card>
  )
}

function Previews() {
  return (
    <Card title="Loading the same preview" label="Two loading bars race. The new version finishes when the old one is half way.">
      <div className="race t" style={t(0.05, 0.95)}><span>Before</span><span className="bar"><i /></span><em className="s2">Ready</em></div>
      <div className="race now t" style={t(0.05, 0.5)}><span>Now</span><span className="bar"><i /></span><em className="s2">Ready</em></div>
    </Card>
  )
}

/** Region, revenue, and the position each row starts in. The array order is the sorted order. */
const regions = [['West', 96, 3], ['North', 81, 1], ['South', 64, 4], ['East', 47, 0], ['Central', 28, 2]] as const

function Grid() {
  return (
    <Card title="Revenue by region, high to low" label="Five shuffled rows slide into order from highest to lowest.">
      <div className="sort">
        {regions.map(([name, v, start], i) => (
          <div key={name} className="t" style={t(0.12 + i * 0.08, 0.5 + i * 0.08, { '--shift': start - i })}>
            <span>{name}</span><span className="bar"><i style={{ width: `${v}%` }} /></span><b>{v}</b>
          </div>
        ))}
      </div>
    </Card>
  )
}

const uploads = ['INV-2041', 'INV-2042', 'INV-2043', 'INV-2044']

function Upload() {
  return (
    <Card title="invoices.xlsx" label="Four rows are checked. One is missing a date, gets fixed, and only then can the file be saved.">
      {uploads.map((id, i) => (
        <div key={id} className="check t" style={t(0.05 + i * 0.1, 0.12 + i * 0.1)}>
          <span>{id}</span>
          <span className="state">
            <em className="s0">Checking</em>
            {i === 2
              ? <><em className="bad">Date missing</em><em className="fixed t" style={t(0.62, 0.68)}>Fixed</em></>
              : <em className="s2">Valid</em>}
          </span>
        </div>
      ))}
      <p className="save t" style={t(0.78, 0.86)}><span>Save 4 rows</span><span aria-hidden="true">Saved to live table</span></p>
    </Card>
  )
}

const answer = 'Create a new key, deploy it, then revoke the old one.'.split(' ')

function Answers() {
  return (
    <Card title="How do I rotate an API key?" label="A question is answered in one sentence, followed by the source it came from.">
      <p className="answer">
        {answer.map((w, i) => <span key={i} className="t" style={t(0.1 + i * 0.045, 0.14 + i * 0.045)}>{w} </span>)}
      </p>
      <p className="source t" style={t(0.7, 0.82)}><b>Source</b> Security guide, “Key rotation”</p>
    </Card>
  )
}

const bids = [['Bidder 12', '₹4,200'], ['Bidder 7', '₹4,650'], ['Bidder 12', '₹5,000'], ['Bidder 31', '₹5,400']]

function Auction() {
  return (
    <Card title="Vintage camera" label="Four bids arrive and the highest one leads.">
      <div className="bids">
        {bids.map(([who, amount], i) => (
          <div key={i} className="t" style={t(0.05 + i * 0.22, 0.17 + i * 0.22)}><span>{who}</span><b>{amount}</b></div>
        ))}
      </div>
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
