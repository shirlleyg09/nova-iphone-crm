'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import { KpiCard, PageHeader } from '@/components/ui'
import { Package, AlertTriangle, TrendingDown, ShoppingCart, DollarSign, TrendingUp, ClipboardList, Users } from 'lucide-react'

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  const [recentVendas, setRecentVendas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [dash, vendas] = await Promise.all([
        supabase.from('vw_dashboard').select('*').single(),
        supabase.from('vendas').select('*, clientes(nome)').order('created_at', { ascending: false }).limit(5),
      ])
      setData(dash.data)
      setRecentVendas(vendas.data || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#6B6B7A' }}>
      Carregando...
    </div>
  )

  const kpis = [
    { label: 'Produtos Cadastrados', value: data?.total_produtos || 0, icon: Package, color: '#C8F542' },
    { label: 'Sem Preço Definido', value: data?.sem_preco || 0, icon: AlertTriangle, color: '#F5C842' },
    { label: 'Margem Baixa', value: data?.margem_baixa || 0, icon: TrendingDown, color: '#F55A5A' },
    { label: 'Vendas no Mês', value: data?.vendas_mes || 0, icon: ShoppingCart, color: '#3DFFC0' },
    { label: 'Faturamento Mensal', value: formatCurrency(data?.faturamento_mes || 0), icon: DollarSign, color: '#C8F542' },
    { label: 'Lucro Estimado', value: formatCurrency(data?.lucro_mes || 0), icon: TrendingUp, color: '#3DFFC0' },
    { label: 'Pedidos em Andamento', value: data?.pedidos_andamento || 0, icon: ClipboardList, color: '#A78BFA' },
    { label: 'Clientes em Negociação', value: data?.clientes_negociacao || 0, icon: Users, color: '#60A5FA' },
  ]

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader
        title="Dashboard"
        description="Visão geral da Nova.iPhone"
      />

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 40 }}>
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{
            background: '#111114', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 16, padding: 24,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A' }}>{label}</span>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: `${color}15`, border: `1px solid ${color}25`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={16} color={color} />
              </div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Vendas Recentes */}
      <div style={{
        background: '#111114', border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 16, overflow: 'hidden',
      }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#F4F3EF', margin: 0 }}>Vendas Recentes</h3>
        </div>
        {recentVendas.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Nenhuma venda registrada</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#1C1C21' }}>
                {['Código', 'Cliente', 'Modelo', 'Valor', 'Status', 'Data'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentVendas.map(v => (
                <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: '#C8F542', fontFamily: 'monospace' }}>{v.codigo}</td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: '#DEDDD8' }}>{v.clientes?.nome || '—'}</td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: '#9898A8' }}>{v.modelo || '—'}</td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: '#C8F542', fontWeight: 700 }}>{formatCurrency(v.valor_venda)}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <span style={{ background: 'rgba(200,245,66,0.08)', color: '#C8F542', border: '1px solid rgba(200,245,66,0.15)', borderRadius: 100, padding: '3px 10px', fontSize: 11, fontWeight: 600 }}>
                      {v.status_pagamento}
                    </span>
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: '#6B6B7A' }}>{new Date(v.data_venda).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
