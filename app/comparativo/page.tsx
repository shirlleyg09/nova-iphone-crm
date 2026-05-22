'use client'
import { useEffect, useState } from 'react'
import { supabase, Produto, ComparativoPreco } from '@/lib/supabase'
import { Modal, Field, Input, Select, Textarea, BtnPrimary, BtnGhost, PageHeader, EmptyState } from '@/components/ui'
import { Plus, BarChart2, ExternalLink, AlertTriangle } from 'lucide-react'
import { formatCurrency, canalLabels, precificacaoStatus } from '@/lib/utils'

const CANAIS = ['mercado_livre', 'amazon', 'magazine_luiza', 'casas_bahia', 'instagram', 'outros', 'nova_iphone']

type ProdutoComComparativo = Produto & {
  comparativos?: ComparativoPreco[]
  menor?: number | null
  maior?: number | null
  media?: number | null
  nova_iphone?: number | null
}

export default function ComparativoPage() {
  const [produtos, setProdutos] = useState<ProdutoComComparativo[]>([])
  const [selected, setSelected] = useState<ProdutoComComparativo | null>(null)
  const [comparativos, setComparativos] = useState<ComparativoPreco[]>([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<Partial<ComparativoPreco>>({ canal: 'mercado_livre', data_consulta: new Date().toISOString().split('T')[0] })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [marketData, setMarketData] = useState<any>(null)

  const loadProdutos = async () => {
    const { data } = await supabase.from('produtos').select('*').eq('status', 'ativo').order('modelo')
    const { data: mkt } = await supabase.from('vw_comparativo_mercado').select('*')
    const map = new Map((mkt || []).map((m: any) => [m.produto_id, m]))
    setProdutos((data || []).map(p => ({ ...p, ...(map.get(p.id) || {}) })))
    setLoading(false)
  }

  const loadComparativos = async (produtoId: string) => {
    const { data } = await supabase.from('comparativo_precos').select('*').eq('produto_id', produtoId).order('canal')
    setComparativos(data || [])
    const { data: mkt } = await supabase.from('vw_comparativo_mercado').select('*').eq('produto_id', produtoId).single()
    setMarketData(mkt)
  }

  useEffect(() => { loadProdutos() }, [])

  const selectProduto = (p: ProdutoComComparativo) => {
    setSelected(p)
    loadComparativos(p.id)
  }

  const openModal = (canal?: string) => {
    setForm({ produto_id: selected?.id, canal: canal || 'mercado_livre', data_consulta: new Date().toISOString().split('T')[0] })
    setModal(true)
  }

  const save = async () => {
    setSaving(true)
    if ((form as any).id) {
      await supabase.from('comparativo_precos').update(form).eq('id', (form as any).id)
    } else {
      await supabase.from('comparativo_precos').insert(form)
    }
    setSaving(false)
    setModal(false)
    if (selected) loadComparativos(selected.id)
    loadProdutos()
  }

  const f = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }))

  const novaIphoneComp = comparativos.find(c => c.canal === 'nova_iphone')
  const mercadoComps = comparativos.filter(c => c.canal !== 'nova_iphone' && c.valor != null)
  const status = precificacaoStatus(novaIphoneComp?.valor ?? null, marketData?.media_mercado ?? null)

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader title="Comparativo de Preços" description="Monitore os preços do mercado por produto" />

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24 }}>
        {/* Lista de produtos */}
        <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A' }}>
            Produtos ({produtos.length})
          </div>
          {loading ? <div style={{ padding: 32, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div> : (
            <div style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 220px)' }}>
              {produtos.map(p => {
                const isSelected = selected?.id === p.id
                return (
                  <div key={p.id} onClick={() => selectProduto(p)} style={{
                    padding: '14px 20px',
                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(200,245,66,0.05)' : 'transparent',
                    borderLeft: isSelected ? '2px solid #C8F542' : '2px solid transparent',
                    transition: 'all 0.15s',
                  }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: isSelected ? '#F4F3EF' : '#DEDDD8', marginBottom: 4 }}>
                      {p.modelo} {p.armazenamento}
                    </div>
                    <div style={{ fontSize: 11, color: '#6B6B7A' }}>{p.cor || 'Sem cor'}</div>
                    {(p as any).preco_nova_iphone && (
                      <div style={{ fontSize: 12, color: '#C8F542', fontWeight: 700, marginTop: 4 }}>
                        {formatCurrency((p as any).preco_nova_iphone)}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Painel de comparativo */}
        <div>
          {!selected ? (
            <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 64, textAlign: 'center', color: '#6B6B7A' }}>
              <BarChart2 size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
              <div>Selecione um produto para ver o comparativo</div>
            </div>
          ) : (
            <>
              {/* Header do produto selecionado */}
              <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#F4F3EF', margin: '0 0 4px', letterSpacing: -0.5 }}>
                      {selected.modelo} {selected.armazenamento}
                    </h2>
                    <div style={{ fontSize: 13, color: '#6B6B7A' }}>{selected.cor} • {selected.condicao} • {selected.origem}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ background: status.color === 'text-lime-400' ? 'rgba(200,245,66,0.1)' : 'rgba(245,200,66,0.1)', color: status.color === 'text-lime-400' ? '#C8F542' : '#F5C842', border: '1px solid', borderColor: status.color === 'text-lime-400' ? 'rgba(200,245,66,0.2)' : 'rgba(245,200,66,0.2)', borderRadius: 100, padding: '4px 12px', fontSize: 12, fontWeight: 600 }}>
                      {status.label}
                    </span>
                    <BtnPrimary onClick={() => openModal()}><Plus size={16} /> Adicionar Preço</BtnPrimary>
                  </div>
                </div>

                {/* Resumo do mercado */}
                {marketData && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginTop: 20, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    {[
                      { label: 'Menor Preço', value: formatCurrency(marketData.menor_preco_mercado), color: '#3DFFC0' },
                      { label: 'Maior Preço', value: formatCurrency(marketData.maior_preco_mercado), color: '#F55A5A' },
                      { label: 'Média Mercado', value: formatCurrency(marketData.media_mercado), color: '#9898A8' },
                      { label: 'Nova.iPhone', value: formatCurrency(marketData.preco_nova_iphone), color: '#C8F542' },
                      { label: 'Diff vs Média', value: marketData.diff_media != null ? (marketData.diff_media >= 0 ? '+' : '') + formatCurrency(marketData.diff_media) : '—', color: marketData.diff_media < 0 ? '#3DFFC0' : '#F5C842' },
                    ].map(({ label, value, color }) => (
                      <div key={label} style={{ background: '#1C1C21', borderRadius: 12, padding: 14 }}>
                        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 6 }}>{label}</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color }}>{value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tabela de canais */}
              <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#F4F3EF' }}>Preços por Canal</span>
                </div>
                {comparativos.length === 0 ? (
                  <EmptyState icon="📊" title="Nenhum preço cadastrado" description="Adicione preços dos concorrentes." action={<BtnPrimary onClick={() => openModal()}><Plus size={16} /> Adicionar</BtnPrimary>} />
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#1C1C21' }}>
                        {['Canal', 'Valor', 'Frete', 'Condição', 'Garantia', 'Consulta', 'Link', ''].map(h => (
                          <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {comparativos.map(c => (
                        <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', background: c.canal === 'nova_iphone' ? 'rgba(200,245,66,0.03)' : 'transparent' }}>
                          <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: c.canal === 'nova_iphone' ? '#C8F542' : '#DEDDD8' }}>
                            {canalLabels[c.canal]}
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 700, color: '#C8F542' }}>{formatCurrency(c.valor)}</td>
                          <td style={{ padding: '12px 16px', fontSize: 12, color: '#6B6B7A' }}>{c.frete_info || '—'}</td>
                          <td style={{ padding: '12px 16px', fontSize: 12, color: '#9898A8' }}>{c.condicao_produto || '—'}</td>
                          <td style={{ padding: '12px 16px', fontSize: 12, color: '#9898A8' }}>{c.garantia_canal || '—'}</td>
                          <td style={{ padding: '12px 16px', fontSize: 11, color: '#6B6B7A' }}>{c.data_consulta ? new Date(c.data_consulta).toLocaleDateString('pt-BR') : '—'}</td>
                          <td style={{ padding: '12px 16px' }}>
                            {c.link && <a href={c.link} target="_blank" rel="noopener noreferrer" style={{ color: '#6B6B7A', display: 'inline-flex' }}><ExternalLink size={14} /></a>}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <button onClick={() => { setForm(c as any); setModal(true) }} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, width: 28, height: 28, cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>✏</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Cadastrar Preço" size="md">
        <div style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field label="Canal" required>
              <Select value={form.canal || ''} onChange={e => f('canal', e.target.value)}>
                {CANAIS.map(c => <option key={c} value={c}>{canalLabels[c]}</option>)}
              </Select>
            </Field>
            <Field label="Valor (R$)" required>
              <Input type="number" value={form.valor || ''} onChange={e => f('valor', parseFloat(e.target.value))} placeholder="0,00" step="0.01" />
            </Field>
            <Field label="Frete">
              <Input value={form.frete_info || ''} onChange={e => f('frete_info', e.target.value)} placeholder="Grátis, R$ 30..." />
            </Field>
            <Field label="Data da Consulta">
              <Input type="date" value={form.data_consulta || ''} onChange={e => f('data_consulta', e.target.value)} />
            </Field>
            <Field label="Condição do Produto">
              <Input value={form.condicao_produto || ''} onChange={e => f('condicao_produto', e.target.value)} placeholder="Novo, Lacrado..." />
            </Field>
            <Field label="Garantia">
              <Input value={form.garantia_canal || ''} onChange={e => f('garantia_canal', e.target.value)} placeholder="12 meses..." />
            </Field>
          </div>
          <Field label="Link do Produto">
            <Input value={form.link || ''} onChange={e => f('link', e.target.value)} placeholder="https://..." />
          </Field>
          <Field label="Observação">
            <Textarea value={form.observacao || ''} onChange={e => f('observacao', e.target.value)} placeholder="Promoção, cupom, condição especial..." />
          </Field>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <BtnGhost onClick={() => setModal(false)}>Cancelar</BtnGhost>
            <BtnPrimary onClick={save} loading={saving}>Salvar</BtnPrimary>
          </div>
        </div>
      </Modal>
    </div>
  )
}
