import { vars } from '@/lib/vars'

/**
 * Splits a heading so each word can rise from behind its own baseline. Screen readers get the plain text.
 * The `slow` word does what it says: it loads.
 */
export function Words({ text, slow }: { text: string; slow?: string }) {
  return (
    <>
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((w, i) => (
          <span key={i} className={w === slow ? 'w slow' : 'w'} style={vars({ '--i': i })}><span>{w}</span>{' '}</span>
        ))}
      </span>
    </>
  )
}

/** Digits spin into place like a counter. Anything that is not a digit stays put. */
export function Roll({ text }: { text: string }) {
  if (!/\d/.test(text)) return <>{text}</>
  return (
    <>
      <span className="sr">{text}</span>
      <span className="roll" aria-hidden="true">
        {Array.from(text).map((c, i) =>
          /\d/.test(c) ? (
            <span key={i} className="digit" style={vars({ '--d': Number(c), '--i': i })}>
              <span>{'0123456789'.split('').map((n) => <span key={n}>{n}</span>)}</span>
            </span>
          ) : <span key={i}>{c === ' ' ? ' ' : c}</span>
        )}
      </span>
    </>
  )
}
