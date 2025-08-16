import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "BENZOBEAMZ - Ultimate Beaming Platform",
  description: "The #1 Roblox Beaming Website with URL shortening capabilities",
  icons: {
    icon: [
      { url: "/benzobeamz-logo.jpg", sizes: "32x32", type: "image/jpeg" },
      { url: "/benzobeamz-logo.jpg", sizes: "16x16", type: "image/jpeg" },
    ],
    shortcut: "/benzobeamz-logo.jpg",
    apple: "/benzobeamz-logo.jpg",
  },
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/benzobeamz-logo.jpg" sizes="any" />
        <link rel="icon" href="/benzobeamz-logo.jpg" type="image/jpeg" />
        <link rel="shortcut icon" href="/benzobeamz-logo.jpg" />
        <meta name="theme-color" content="#00ffff" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
