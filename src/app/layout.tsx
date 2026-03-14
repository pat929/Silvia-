import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Silvia Home Services",
  description: "Your home tech, organized.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 text-gray-900" style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>
        {children}
      </body>
    </html>
  )
}
