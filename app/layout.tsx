import type { Metadata } from 'next'
import './globals.css'
import { Sidebar } from '@/components/Sidebar'

export const metadata: Metadata = {
  title: 'Nova.iPhone CRM',
  description: 'Sistema de gestão para loja Apple por encomenda',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ display:'flex', height:'100vh', overflow:'hidden', background:'#09090A', color:'#DEDDD8', margin:0 }}>
        <Sidebar />
        <main style={{ flex:1, overflowY:'auto', background:'#09090A' }}>
          {children}
        </main>
      </body>
    </html>
  )
}
