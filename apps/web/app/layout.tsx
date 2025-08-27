'use client'

import { Inter } from 'next/font/google'
import './globals.css'
import { SupabaseAuthProvider } from '@/contexts/SupabaseAuthContext'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <title>Salão System - Sistema de Gestão</title>
        <meta name="description" content="Sistema de gestão para salão de beleza" />
      </head>
      <body className={inter.className}>
        <SupabaseAuthProvider>
          {children}
        </SupabaseAuthProvider>
      </body>
    </html>
  )
}
