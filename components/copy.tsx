'use client'

import { useEffect, useState } from 'react'

/** Copies text in one press. If the browser refuses, the address is still on the page to select. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState('idle'), 2200)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <button type="button" className="button solid js" onClick={() => navigator.clipboard.writeText(text).then(() => setState('done'), () => setState('failed'))}>
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Couldn’t copy' : label}</span>
    </button>
  )
}
