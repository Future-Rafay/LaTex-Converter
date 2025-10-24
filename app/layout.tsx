import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'LaTeX to Word Converter | Convert Math Equations to DOCX',
  description: 'Free online tool to convert LaTeX mathematical equations into editable Microsoft Word (.docx) format. Fast, accurate, and easy to use with real-time preview.',
  keywords: [
    'LaTeX', 
    'Word', 
    'DOCX', 
    'Math', 
    'Equation', 
    'Converter', 
    'LaTeX to Word',
    'Math Equation Converter',
    'OMML',
    'MathML',
    'Microsoft Word Equations',
    'LaTeX Math',
    'Online Converter'
  ],
  authors: [{ name: 'LaTeX Converter Team' }],
  creator: 'LaTeX Converter',
  publisher: 'LaTeX Converter',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://latex-converter.com',
    title: 'LaTeX to Word Converter | Convert Math Equations to DOCX',
    description: 'Free online tool to convert LaTeX mathematical equations into editable Microsoft Word (.docx) format. Fast, accurate, and easy to use with real-time preview.',
    siteName: 'LaTeX to Word Converter',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LaTeX to Word Converter',
    description: 'Convert LaTeX math equations to editable Word format',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
