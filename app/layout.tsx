import React from "react"
import type { Metadata } from 'next'
import { Poppins, Roboto, Fira_Code } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const _poppins = Poppins({ 
  subsets: ["latin"],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins'
})

const _roboto = Roboto({ 
  subsets: ["latin"],
  weight: ['300', '400', '500'],
  variable: '--font-roboto'
})

const _firaCode = Fira_Code({ 
  subsets: ["latin"],
  weight: ['400', '500'],
  variable: '--font-fira-code'
})

export const metadata: Metadata = {
  title: 'AI Academic Integrity Guard',
  description: 'Detect AI-generated content in academic essays with advanced analysis',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
