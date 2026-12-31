import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import './globals.css'

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font', display: 'swap' })

const title = 'Shivansh Pathak, backend developer'
const description =
  'Nobody should have to wait for data. Backend developer at Genpact building report automation, search and data pipelines in Python, Java and AWS.'

export const metadata: Metadata = {
  metadataBase: new URL('https://shivansh-pathak.netlify.app'),
  title,
  description,
  openGraph: { title, description, type: 'website', url: '/' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#e6eaf1' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>{children}</body>
    </html>
  )
}
