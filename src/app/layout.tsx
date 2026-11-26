import type { Metadata } from "next"
import Link from "next/link"
import "./globals.css"

export const metadata: Metadata = {
  title: "Expense Tracker",
  description: "A small expense tracker built with Next.js",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/summary">Summary</Link>
        </nav>
        {children}
      </body>
    </html>
  )
}