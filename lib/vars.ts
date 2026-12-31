import type { CSSProperties } from 'react'

/** CSS custom properties as a style prop. React's types only know the built-in ones. */
export const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties
