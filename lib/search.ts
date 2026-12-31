import { projects, skills, systems } from './content'

/**
 * Search over the work and the skills. Small enough to run on every keystroke.
 * Each entry also owns some of the 5,000 rows, so the picture can light up what matches.
 */
export type Entry = { id: string; kind: 'work' | 'skill'; href: string; name: string; detail: string; words: string[] }

/** Text as lower-case words. */
export const termsOf = (s: string) => s.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean)

const work: Entry[] = [...systems, ...projects].map((s) => {
  const detail = [s.tech, ...s.also].join(', ')
  return { id: s.id, kind: 'work', href: `#${s.id}`, name: s.name, detail, words: termsOf([s.name, ...s.title, s.line, detail].join(' ')) }
})
const known: Entry[] = skills.flatMap(([group, list]) =>
  list.split(', ').map((name) => ({ id: `skill-${name}`, kind: 'skill' as const, href: '#skills', name, detail: `Skills, ${group.toLowerCase()}`, words: termsOf(name) }))
)
const entries = [...work, ...known]

/** Every word typed has to start a word in the entry. Whole-word matches come first, and work before skills. */
export function search(query: string): Entry[] {
  const terms = termsOf(query)
  if (!terms.length) return []
  const whole = (e: Entry) => (terms.every((t) => e.words.includes(t)) ? 0 : 1)
  return entries
    .filter((e) => terms.every((t) => e.words.some((w) => w.startsWith(t))))
    .sort((a, b) => Number(a.kind === 'skill') - Number(b.kind === 'skill') || whole(a) - whole(b))
}

/** Cuts text into pieces, marking the ones the query matches. */
export function highlight(text: string, query: string): { text: string; hit: boolean }[] {
  const terms = termsOf(query)
  return text.split(/([^A-Za-z0-9+#]+)/).filter(Boolean).flatMap((piece) => {
    const term = terms.filter((t) => piece.toLowerCase().startsWith(t)).sort((a, b) => b.length - a.length)[0]
    return term ? [{ text: piece.slice(0, term.length), hit: true }, { text: piece.slice(term.length), hit: false }] : [{ text: piece, hit: false }]
  })
}

/** Rows are lit in runs of 50 neighbours. Half the runs belong to work, half to skills. */
export const RUNS = 100
const owner = (run: number) => {
  const n = run >> 1
  return run % 2 ? known[n % known.length] : work[n % work.length]
}

const lit = new Float32Array(RUNS)
let searching = false
/** Null when nobody is searching. */
export const litRuns = () => (searching ? lit : null)
export function light(query: string, matches: Entry[]) {
  searching = termsOf(query).length > 0
  for (let run = 0; run < RUNS; run++) lit[run] = matches.includes(owner(run)) ? 1 : 0
}
