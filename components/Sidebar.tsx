'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, BarChart2, Table2, Calculator,
  Users, ShoppingCart, ClipboardList, Truck, Wallet,
  FileBarChart, ChevronRight
} from 'lucide-react'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/produtos', label: 'Produtos', icon: Package },
  { href: '/comparativo', label: 'Comparativo', icon: BarChart2 },
  { href: '/tabela-precos', label: 'Tabela de Preços', icon: Table2 },
  { href: '/custos', label: 'Custos Operacionais', icon: Calculator },
  { href: '/clientes', label: 'Clientes', icon: Users },
  { href: '/vendas', label: 'Vendas', icon: ShoppingCart },
  { href: '/encomendas', label: 'Encomendas', icon: ClipboardList },
  { href: '/fornecedores', label: 'Fornecedores', icon: Truck },
  { href: '/financeiro', label: 'Financeiro', icon: Wallet },
  { href: '/relatorios', label: 'Relatórios', icon: FileBarChart },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside style={{
      width: 240,
      minWidth: 240,
      height: '100vh',
      background: '#111114',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{
          fontWeight: 800,
          fontSize: 18,
          letterSpacing: -0.5,
          color: '#F4F3EF',
          lineHeight: 1.1,
        }}>
          NOVA<span style={{ color: '#C8F542' }}>.</span>iPHONE
        </div>
        <div style={{ fontSize: 10, color: '#6B6B7A', textTransform: 'uppercase', letterSpacing: 2, marginTop: 4 }}>
          CRM & Gestão
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 16px',
              margin: '1px 8px',
              borderRadius: 10,
              textDecoration: 'none',
              color: active ? '#C8F542' : '#6B6B7A',
              background: active ? 'rgba(200,245,66,0.08)' : 'transparent',
              borderLeft: active ? '2px solid #C8F542' : '2px solid transparent',
              fontSize: 13,
              fontWeight: active ? 600 : 400,
              transition: 'all 0.15s',
            }}>
              <Icon size={16} />
              <span style={{ flex: 1 }}>{label}</span>
              {active && <ChevronRight size={12} style={{ opacity: 0.5 }} />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        fontSize: 10,
        color: '#3E3E46',
        textAlign: 'center',
      }}>
        © 2025 Nova.iPhone
      </div>
    </aside>
  )
}
