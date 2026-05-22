'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { PageHeader, BtnGhost } from '@/components/ui'
import { formatCurrency, formatPercent, statusPrecoColor, statusPrecoLabel } from '@/lib/utils'
import { Calculator, RefreshCw } from 'lucide-react'

export default function TabelaPrecosPage() {
  const [tabela, setTabela] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [simMargem, setSimMargem] = useState(20)
  const [simCusto, setSimCusto] = useState(0)
  const [filterStatus, setFilterStatus] = useState('todos')

  const load = async () => {
    setLoading(true)
    const { data } = await supabase.from('vw_tabela_precos').select('*').order('modelo' as any)
    setTabela(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = tabela.filter(r => filterStatus === 'todos' || r.status_preco === filterStatus)

  const simPreco = simCusto > 0 ? simCusto / (1 - simMargem / 100) : 0
  const simLucro = simPreco - simCusto

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader
        title="Tabela de Preços"
        description="Preços oficiais da Nova.iPhone com cálculo automático de margem"
        action={
          <div style={{ display: 'flex', gap: 12 }}>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '9px 14px', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              <option value="todos">Todos os Status</option>
              <option value="ok">OK</option>
              <option value="margem_baixa">Margem Baixa</option>
              <option value="pendente">Pendente</option>
              <option value="custo_pendente">Custo Pendente</option>
              <option value="prejuizo">Prejuízo</option>
            </select>
            <button onClick={load} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '9px 14px', cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <RefreshCw size={14} /> Atualizar
            </button>
          </div>
        }
      />

      {/* Simulador de Preço */}
      <div style={{ background: 'linear-gradient(135deg, rgba(200,245,66,0.06), rgba(61,255,192,0.04))', border: '1px solid rgba(200,245,66,0.2)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <Calculator size={18} color="#C8F542" />
          <span style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF' }}>Simulador de Preço com Margem</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, alignItems: 'end' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 6 }}>Custo Final (R$)</div>
            <input
              type="number"
              value={simCusto || ''}
              onChange={e => setSimCusto(parseFloat(e.target.value) || 0)}
              placeholder="0,00"
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#DEDDD8', padding: '10px 14px', fontSize: 14, width: '100%', outline: 'none' }}
            />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 6 }}>Margem Desejada (%)</div>
            <div>
              <input
                type="range" min={5} max={60} value={simMargem}
                onChange={e => setSimMargem(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: '#C8F542' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#6B6B7A', marginTop: 4 }}>
                <span>5%</span><span style={{ color: '#C8F542', fontWeight: 700 }}>{simMargem}%</span><span>60%</span>
              </div>
            </div>
          </div>
          <div style={{ background: '#1C1C21', borderRadius: 12, padding: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 4 }}>Preço Sugerido</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#C8F542' }}>{formatCurrency(simPreco)}</div>
          </div>
          <div style={{ background: '#1C1C21', borderRadius: 12, padding: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 4 }}>Lucro Estimado</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#3DFFC0' }}>{formatCurrency(simLucro)}</div>
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Nenhum produto encontrado. Cadastre produtos e defina os preços no Comparativo.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1000 }}>
              <thead>
                <tr style={{ background: '#1C1C21' }}>
                  {['Modelo', 'Variação', 'Arm.', 'Cor', 'Custo Forn.', 'Custo Op.', 'Custo Total', 'Preço Nova.iPhone', 'Lucro Est.', 'Margem', 'Status'].map(h => (
                    <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 14, color: '#F4F3EF', fontWeight: 600, whiteSpace: 'nowrap' }}>{row.modelo}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#9898A8', textTransform: 'capitalize' }}>{row.variacao || '—'}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#C8F542', fontWeight: 600 }}>{row.armazenamento || '—'}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#9898A8' }}>{row.cor || '—'}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{formatCurrency(row.valor_fornecedor)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{formatCurrency(row.custo_operacional_total)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#DEDDD8', fontWeight: 600 }}>{formatCurrency(row.custo_total)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 15, color: '#C8F542', fontWeight: 800 }}>
                      {row.preco_nova_iphone ? formatCurrency(row.preco_nova_iphone) : <span style={{ color: '#6B6B7A', fontSize: 12 }}>Pendente</span>}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: (row.lucro_estimado || 0) > 0 ? '#3DFFC0' : '#F55A5A', fontWeight: 600 }}>
                      {formatCurrency(row.lucro_estimado)}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: (row.margem_lucro || 0) >= 15 ? '#C8F542' : '#F5C842', fontWeight: 700 }}>
                      {formatPercent(row.margem_lucro)}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className={`badge ${statusPrecoColor(row.status_preco)}`}>
                        {statusPrecoLabel(row.status_preco)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Legenda */}
      <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
        {[
          { status: 'ok', label: 'OK (margem ≥ 10%)' },
          { status: 'margem_baixa', label: 'Margem Baixa (< 10%)' },
          { status: 'pendente', label: 'Sem preço definido' },
          { status: 'custo_pendente', label: 'Sem custo definido' },
          { status: 'prejuizo', label: 'Prejuízo' },
        ].map(({ status, label }) => (
          <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6B6B7A' }}>
            <span className={`badge ${statusPrecoColor(status)}`}>{statusPrecoLabel(status)}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
