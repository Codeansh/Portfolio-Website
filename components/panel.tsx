import type { Step } from '@/lib/content'
import { vars } from '@/lib/vars'
import { Demo } from './demos'
import { Roll, Words } from './text'

/** One system or project: its text, its demo card, and the shape the rows take behind it. */
export function Panel({ step: s, shape }: { step: Step; shape: number }) {
  return (
    <section id={s.id} className={shape % 2 ? 'step' : 'step flip'} data-shape={shape} aria-labelledby={`${s.id}-t`}>
      <div className="hold">
        <div className="copy rv">
          <p className="name">{s.name}</p>
          <h2 id={`${s.id}-t`}>
            {s.title.map((t, i) => <span key={t} className="row" style={vars({ '--after': i * 6 })}><Words text={t} />{' '}</span>)}
          </h2>
          <p className="line">{s.line}</p>
          {s.result && <p className="result"><strong><Roll text={s.result[0]} /></strong> {s.result[1]}</p>}
          <p className="tech">{s.tech}{s.also.map((word) => <span key={word} className="also" hidden>, {word}</span>)}</p>
        </div>
        <Demo id={s.id} how={s.how} />
      </div>
    </section>
  )
}
