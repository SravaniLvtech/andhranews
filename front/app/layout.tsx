import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'East Godavari District - News Paper Clippings',
  description: 'News Paper Clippings - East Godavari District, Rajamahendravaram - 16-10-2025',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="te">
      <body>{children}</body>
    </html>
  )
}
