'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/ui'
import { formatCurrency, formatPercent } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#C8F542','#3DFFC0','#A78BFA','#60A5FA','#F5C842','#F59842','#F55A5A']

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ color: '#9898A8', marginBottom: 4 }}>{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color || '#C8F542', fontWeight: 700 }}>
          {typeof p.value === 'number' && p.value > 100 ? formatCurrency(p.value) : p.value}
        </div>
      ))}
    </div>
  )
}

export default function RelatoriosPage() {
  const [tab, setTab] = useState('vendas')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>({})

  useEffect(() => {
    async function load() {
      const [
        vendas, clientes, tabPrecos, financeiro, custos
      ] = await Promise.all([
        supabase.from('vendas').select('*, clientes(nome), produtos(modelo)').order('data_venda', { ascending: false }),
        supabase.from('clientes').select('*'),
        supabase.from('vw_tabela_precos').select('*'),
        supabase.from('financeiro').select('*'),
        supabase.from('custos_operacionais').select('*, produtos(modelo, armazenamento)'),
      ])

      const now = new Date()
      const mesAtual = vendas.data?.filter(v => {
        const d = new Date(v.data_venda)
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      }) || []

      // Vendas por mês (últimos 6 meses)
      const vendasPorMes: Record<string, { fat: number, lucro: number, qtd: number }> = {}
      for (let i = 5; i >= 0; i--) {
        const d = new Date(); d.setMonth(d.getMonth() - i)
        const key = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
        vendasPorMes[key] = { fat: 0, lucro: 0, qtd: 0 }
      }
      vendas.data?.forEach(v => {
        const d = new Date(v.data_venda)
        const key = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
        if (vendasPorMes[key] !== undefined) {
          vendasPorMes[key].fat += v.valor_venda || 0
          vendasPorMes[key].lucro += v.lucro_estimado || 0
          vendasPorMes[key].qtd += 1
        }
      })
      const chartVendas = Object.entries(vendasPorMes).map(([mes, v]) => ({ mes, ...v }))

      // Produtos mais vendidos
      const modeloCount: Record<string, { modelo: string, qtd: number, fat: number }> = {}
      vendas.data?.forEach(v => {
        const m = v.modelo || 'Desconhecido'
        if (!modeloCount[m]) modeloCount[m] = { modelo: m, qtd: 0, fat: 0 }
        modeloCount[m].qtd++
        modeloCount[m].fat += v.valor_venda || 0
      })
      const maisVendidos = Object.values(modeloCount).sort((a, b) => b.qtd - a.qtd).slice(0, 8)

      // Produtos por margem
      const comMargem = (tabPrecos.data || []).filter(p => p.margem_lucro != null).sort((a: any, b: any) => b.margem_lucro - a.margem_lucro)
      const maiorMargem = comMargem.slice(0, 5)
      const menorMargem = [...comMargem].reverse().slice(0, 5)
      const semPreco = (tabPrecos.data || []).filter((p: any) => p.status_preco === 'pendente')

      // Clientes por status
      const statusCount: Record<string, number> = {}
      clientes.data?.forEach(c => { statusCount[c.status] = (statusCount[c.status] || 0) + 1 })
      const clientesPorStatus = Object.entries(statusCount).map(([name, value]) => ({ name, value }))

      // Financeiro summary
      const totalFat = financeiro.data?.reduce((a, f) => a + (f.valor_recebido || 0), 0) || 0
      const totalLucro = financeiro.data?.filter(f => f.status === 'recebido').reduce((a, f) => a + (f.lucro_liquido || 0), 0) || 0

      // Custos por produto
      const custosProd = (custos.data || []).map((c: any) => ({
        produto: `${c.produtos?.modelo || '?'} ${c.produtos?.armazenamento || ''}`.trim(),
        fornecedor: c.valor_fornecedor || 0,
        operacional: c.custo_operacional_total || 0,
        total: c.custo_final || 0,
      })).slice(0, 10)

      setData({
        chartVendas, maisVendidos, maiorMargem, menorMargem, semPreco,
        clientesPorStatus, mesAtual, totalFat, totalLucro,
        custosProd, tabPrecos: tabPrecos.data || [],
        totalVendas: vendas.data?.length || 0,
        fatMes: mesAtual.reduce((a, v) => a + v.valor_venda, 0),
        lucroMes: mesAtual.reduce((a, v) => a + (v.lucro_estimado || 0), 0),
        clientesNegociacao: clientes.data?.filter(c => ['novo_lead','em_atendimento','orcamento_enviado'].includes(c.status)).length || 0,
        clientesCompraram: clientes.data?.filter(c => ['entregue','pos_venda'].includes(c.status)).length || 0,
      })
      setLoading(false)
    }
    load()
  }, [])

  const TABS = [
    { id: 'vendas', label: 'Vendas & Faturamento' },
    { id: 'produtos', label: 'Produtos' },
    { id: 'clientes', label: 'Clientes' },
    { id: 'custos', label: 'Custos' },
  ]

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader title="Relatórios" description="Visão analítica do negócio" />

      {/* KPI Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12, marginBottom: 28 }}>
        {[
          { label: 'Total de Vendas', value: data.totalVendas || 0 },
          { label: 'Fat. no Mês', value: formatCurrency(data.fatMes || 0), color: '#C8F542' },
          { label: 'Lucro no Mês', value: formatCurrency(data.lucroMes || 0), color: '#3DFFC0' },
          { label: 'Clientes Negociação', value: data.clientesNegociacao || 0, color: '#F5C842' },
          { label: 'Clientes Entregues', value: data.clientesCompraram || 0, color: '#3DFFC0' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 8 }}>{label}</div>
            <div style={{ fontSize: typeof value === 'number' ? 26 : 18, fontWeight: 800, color: color || '#F4F3EF' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 6 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '9px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: tab === t.id ? '#C8F542' : 'transparent',
            color: tab === t.id ? '#09090A' : '#6B6B7A',
            fontSize: 13, fontWeight: tab === t.id ? 700 : 400,
            transition: 'all 0.2s',
          }}>{t.label}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ padding: 64, textAlign: 'center', color: '#6B6B7A' }}>Carregando relatórios...</div>
      ) : (
        <>
          {/* VENDAS TAB */}
          {tab === 'vendas' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {/* Faturamento mensal */}
                <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF', marginBottom: 20 }}>Faturamento Mensal (6 meses)</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={data.chartVendas}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="mes" tick={{ fill: '#6B6B7A', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#6B6B7A', fontSize: 11 }} tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="fat" fill="#C8F542" radius={[4,4,0,0]} name="Faturamento" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Lucro mensal */}
                <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF', marginBottom: 20 }}>Lucro Estimado por Mês</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={data.chartVendas}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="mes" tick={{ fill: '#6B6B7A', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#6B6B7A', fontSize: 11 }} tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="lucro" stroke="#3DFFC0" strokeWidth={2} dot={{ fill: '#3DFFC0', r: 4 }} name="Lucro" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Produtos mais vendidos */}
              <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF', marginBottom: 20 }}>Produtos Mais Vendidos</div>
                {data.maisVendidos?.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 32, color: '#6B6B7A' }}>Nenhuma venda registrada ainda</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 24 }}>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={data.maisVendidos} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis type="number" tick={{ fill: '#6B6B7A', fontSize: 11 }} />
                        <YAxis dataKey="modelo" type="category" tick={{ fill: '#9898A8', fontSize: 11 }} width={140} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="qtd" fill="#C8F542" radius={[0,4,4,0]} name="Qtd vendida" />
                      </BarChart>
                    </ResponsiveContainer>
                    <div>
                      {data.maisVendidos?.map((p: any, i: number) => (
                        <div key={p.modelo} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: '#C8F542', width: 20 }}>{i+1}</span>
                          <span style={{ flex: 1, fontSize: 13, color: '#DEDDD8' }}>{p.modelo}</span>
                          <span style={{ fontSize: 13, color: '#C8F542', fontWeight: 700 }}>{p.qtd}x</span>
                          <span style={{ fontSize: 12, color: '#9898A8' }}>{formatCurrency(p.fat)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PRODUTOS TAB */}
          {tab === 'produtos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {/* Maior margem */}
                <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#C8F542', marginBottom: 16 }}>🏆 Maior Margem de Lucro</div>
                  {data.maiorMargem?.length === 0 ? <div style={{ color: '#6B6B7A', textAlign: 'center', padding: 24 }}>Sem dados</div> : (
                    data.maiorMargem?.map((p: any, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#C8F542', width: 20 }}>{i+1}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, color: '#DEDDD8' }}>{p.modelo} {p.armazenamento}</div>
                          <div style={{ fontSize: 11, color: '#6B6B7A' }}>{p.cor}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 15, fontWeight: 800, color: '#C8F542' }}>{formatPercent(p.margem_lucro)}</div>
                          <div style={{ fontSize: 11, color: '#6B6B7A' }}>{formatCurrency(p.lucro_estimado)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Menor margem */}
                <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#F5C842', marginBottom: 16 }}>⚠️ Menor Margem de Lucro</div>
                  {data.menorMargem?.length === 0 ? <div style={{ color: '#6B6B7A', textAlign: 'center', padding: 24 }}>Sem dados</div> : (
                    data.menorMargem?.map((p: any, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#F5C842', width: 20 }}>{i+1}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, color: '#DEDDD8' }}>{p.modelo} {p.armazenamento}</div>
                          <div style={{ fontSize: 11, color: '#6B6B7A' }}>{p.cor}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 15, fontWeight: 800, color: '#F5C842' }}>{formatPercent(p.margem_lucro)}</div>
                          <div style={{ fontSize: 11, color: '#6B6B7A' }}>{formatCurrency(p.lucro_estimado)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Sem preço */}
              <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#F55A5A' }}>🔴 Produtos Sem Preço Definido ({data.semPreco?.length || 0})</div>
                </div>
                {data.semPreco?.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: '#3DFFC0', fontSize: 14 }}>✅ Todos os produtos têm preço definido!</div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#1C1C21' }}>
                        {['Modelo','Variação','Armazenamento','Cor','Status'].map(h => (
                          <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.semPreco?.map((p: any, i: number) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          <td style={{ padding: '10px 14px', fontSize: 13, color: '#DEDDD8', fontWeight: 600 }}>{p.modelo}</td>
                          <td style={{ padding: '10px 14px', fontSize: 12, color: '#9898A8', textTransform: 'capitalize' }}>{p.variacao || '—'}</td>
                          <td style={{ padding: '10px 14px', fontSize: 13, color: '#C8F542', fontWeight: 600 }}>{p.armazenamento || '—'}</td>
                          <td style={{ padding: '10px 14px', fontSize: 12, color: '#9898A8' }}>{p.cor || '—'}</td>
                          <td style={{ padding: '10px 14px' }}>
                            <span style={{ background: 'rgba(245,90,90,0.08)', color: '#F55A5A', border: '1px solid rgba(245,90,90,0.2)', borderRadius: 100, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>Sem Preço</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* CLIENTES TAB */}
          {tab === 'clientes' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF', marginBottom: 20 }}>Clientes por Status (Funil)</div>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={data.clientesPorStatus} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${value}`}>
                      {data.clientesPorStatus?.map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#DEDDD8' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF', marginBottom: 20 }}>Distribuição de Clientes</div>
                {data.clientesPorStatus?.map((item: any, i: number) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 13, color: '#9898A8' }}>{item.name.replace(/_/g,' ')}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF' }}>{item.value}</span>
                    <div style={{ width: 80, height: 4, background: '#2A2A32', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(100, (item.value / Math.max(...data.clientesPorStatus.map((x: any) => x.value))) * 100)}%`, background: COLORS[i % COLORS.length], borderRadius: 2 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOS TAB */}
          {tab === 'custos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF', marginBottom: 20 }}>Custos Operacionais por Produto</div>
                {data.custosProd?.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 32, color: '#6B6B7A' }}>Nenhum custo cadastrado ainda. Acesse Custos Operacionais para definir.</div>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={data.custosProd}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="produto" tick={{ fill: '#6B6B7A', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#6B6B7A', fontSize: 11 }} tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="fornecedor" stackId="a" fill="#C8F542" name="Fornecedor" radius={[0,0,0,0]} />
                        <Bar dataKey="operacional" stackId="a" fill="#3DFFC0" name="Operacional" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 24 }}>
                      <thead>
                        <tr style={{ background: '#1C1C21' }}>
                          {['Produto','Custo Fornecedor','Custo Operacional','Custo Total'].map(h => (
                            <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.custosProd?.map((c: any, i: number) => (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                            <td style={{ padding: '10px 14px', fontSize: 13, color: '#DEDDD8', fontWeight: 600 }}>{c.produto}</td>
                            <td style={{ padding: '10px 14px', fontSize: 13, color: '#9898A8' }}>{formatCurrency(c.fornecedor)}</td>
                            <td style={{ padding: '10px 14px', fontSize: 13, color: '#3DFFC0' }}>{formatCurrency(c.operacional)}</td>
                            <td style={{ padding: '10px 14px', fontSize: 14, color: '#C8F542', fontWeight: 700 }}>{formatCurrency(c.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
