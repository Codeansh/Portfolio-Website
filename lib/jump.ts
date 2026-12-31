import { scrollToY } from './motion'
import { type Entry, termsOf } from './search'

/** Goes from a search result to the words that matched, and marks them on the page. */
// The CSS Custom Highlight API, which marks text without touching the page's elements. This TypeScript
// doesn't know it, and nor do older browsers: there the page still goes to the right place.
type Marks = { set: (name: string, ranges: Range[]) => void; clear: (name: string) => void }
const marks = (): Marks | null => {
  const { highlights } = CSS as unknown as { highlights?: Map<string, object> }
  const { Highlight } = window as unknown as { Highlight?: new (...ranges: Range[]) => object }
  if (!highlights || !Highlight) return null
  return { set: (name, ranges) => { highlights.set(name, new Highlight(...ranges)) }, clear: (name) => { highlights.delete(name) } }
}
const MARK = 'found'
const SHOW_FOR = 8000
let timer = 0

/** Every place in `root` where `find` says a match starts, as ranges. Text only screen readers get is skipped. */
function rangesIn(root: Element, find: (text: string) => [number, number][]): Range[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const ranges: Range[] = []
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (node.parentElement?.closest('.sr, [hidden]')) continue
    for (const [start, end] of find(node.textContent ?? '')) {
      const range = document.createRange()
      range.setStart(node, start)
      range.setEnd(node, end)
      ranges.push(range)
    }
  }
  return ranges
}

export function clearFound() {
  clearTimeout(timer)
  marks()?.clear(MARK)
  document.querySelectorAll<HTMLElement>('.also').forEach((el) => { el.hidden = true })
}

export function jumpTo(entry: Entry, query: string) {
  clearFound()
  const section = document.querySelector<HTMLElement>(entry.href)
  if (!section) return
  const terms = termsOf(query)
  const words = (text: string) => Array.from(text.matchAll(/[A-Za-z0-9+#]+/g))
    .filter((w) => terms.some((t) => w[0].toLowerCase().startsWith(t)))
    .map((w): [number, number] => [w.index!, w.index! + w[0].length])

  const vh = window.innerHeight
  let ranges: Range[]
  let y: number
  /** Wide screens: the panel stays put while the page scrolls past it. */
  const held = getComputedStyle(section.firstElementChild!).position === 'sticky'
  if (entry.kind === 'skill') {
    // The skill itself, in the middle of the screen.
    ranges = Array.from(section.querySelectorAll('.table:not(.strong) dd')).flatMap((dd) => rangesIn(dd, (text) => {
      const names = text.split(', ')
      const at = names.indexOf(entry.name)
      if (at < 0) return []
      const start = names.slice(0, at).join(', ').length + (at ? 2 : 0)
      return [[start, start + entry.name.length]]
    }))
    const box = (ranges[0] ?? section).getBoundingClientRect()
    y = window.scrollY + box.top + box.height / 2 - vh * 0.5
  } else {
    // Matching words that are not in the text join the list of tools while they are marked.
    section.querySelectorAll<HTMLElement>('.also').forEach((el) => { el.hidden = !words(el.textContent ?? '').length })
    const copy = section.querySelector('.copy')!
    ranges = rangesIn(copy, words)
    const box = section.getBoundingClientRect()
    y = window.scrollY + (held
      // The panel holds still while its demo plays: stop where the demo has finished.
      ? box.top + (box.height - vh) * 0.9
      // Stacked: the list of tools near the bottom of the screen, with the title and text above it.
      : copy.getBoundingClientRect().bottom - vh * 0.8)
  }

  // On a very short screen that can leave the match out of view. Then the match itself decides.
  const tops = ranges.map((r) => window.scrollY + r.getBoundingClientRect().top)
  if (!held && tops.length && !tops.some((top) => top > y + 80 && top < y + vh - 40)) y = tops[0] - vh * 0.4

  marks()?.set(MARK, ranges)
  timer = window.setTimeout(clearFound, SHOW_FOR)
  // Tabbing carries on from the result, not from the search button.
  section.tabIndex = -1
  section.focus({ preventScroll: true })
  scrollToY(y)
}
