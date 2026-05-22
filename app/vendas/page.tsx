'use client'
import { useEffect, useState } from 'react'
import { supabase, Venda, Cliente, Produto } from '@/lib/supabase'
import { Modal, Field, Input, Select, Textarea, BtnPrimary, BtnGhost, PageHeader, EmptyState } from '@/components/ui'
import { Plus, ShoppingCart } from 'lucide-react'
import { statusVendaLabels, statusVendaColor, formatCurrency, formatDate, formatPercent } from '@/lib/utils'

const STATUS_VENDA = Object.entries(statusVendaLabels)
const PAGAMENTOS = ['PIX', 'Cartão Crédito', 'Cartão Débito', 'Transferência', 'Boleto', 'Parcelado', 'Dinheiro']

const emptyForm: any = {
  cliente_id: '', produto_id: '', modelo: '', armazenamento: '', cor: '',
  valor_venda: '', valor_custo_fornecedor: '', custo_operacional: '',
  forma_pagamento: 'PIX', status_pagamento: 'venda_criada',
  data_venda: new Date().toISOString().split('T')[0],
  data_prevista_entrega: '', responsavel: '', observacoes: '',
}

export default function VendasPage() {
  const [vendas, setVendas] = useState<Venda[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<any>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [filterStatus, setFilterStatus] = useState('todos')

  const load = async () => {
    const [v, c, p] = await Promise.all([
      supabase.from('vendas').select('*, clientes(nome), produtos(modelo)').order('created_at', { ascending: false }),
      supabase.from('clientes').select('id, nome').order('nome'),
      supabase.from('produtos').select('id, modelo, armazenamento, cor').eq('status', 'ativo').order('modelo'),
    ])
    setVendas(v.data || [])
    setClientes(c.data || [])
    setProdutos(p.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    setSaving(true)
    const payload = {
      ...form,
      valor_venda: parseFloat(form.valor_venda) || 0,
      valor_custo_fornecedor: parseFloat(form.valor_custo_fornecedor) || 0,
      custo_operacional: parseFloat(form.custo_operacional) || 0,
      cliente_id: form.cliente_id || null,
      produto_id: form.produto_id || null,
    }
    if (form.id) await supabase.from('vendas').update(payload).eq('id', form.id)
    else await supabase.from('vendas').insert(payload)
    setSaving(false)
    setModal(false)
    load()
  }

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  const filtered = vendas.filter(v => filterStatus === 'todos' || v.status_pagamento === filterStatus)

  // Live calc in form
  const vl = parseFloat(form.valor_venda) || 0
  const vc = parseFloat(form.valor_custo_fornecedor) || 0
  const vo = parseFloat(form.custo_operacional) || 0
  const custoTotal = vc + vo
  const lucro = vl - custoTotal
  const margem = vl > 0 ? (lucro / vl) * 100 : 0

  // Monthly totals
  const now = new Date()
  const mes = vendas.filter(v => {
    const d = new Date(v.data_venda)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const fat = mes.reduce((a, v) => a + v.valor_venda, 0)
  const lucroMes = mes.reduce((a, v) => a + (v.lucro_estimado || 0), 0)

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader
        title="Vendas"
        description={`${vendas.length} venda(s) registrada(s)`}
        action={
          <div style={{ display: 'flex', gap: 12 }}>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '9px 14px', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              <option value="todos">Todos os Status</option>
              {STATUS_VENDA.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <BtnPrimary onClick={() => { setForm(emptyForm); setModal(true) }}><Plus size={16} /> Nova Venda</BtnPrimary>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total de Vendas', value: vendas.length, color: '#C8F542' },
          { label: 'Vendas no Mês', value: mes.length, color: '#3DFFC0' },
          { label: 'Faturamento do Mês', value: formatCurrency(fat), color: '#C8F542' },
          { label: 'Lucro do Mês', value: formatCurrency(lucroMes), color: '#3DFFC0' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 8 }}>{label}</div>
            <div style={{ fontSize: typeof value === 'number' ? 26 : 20, fontWeight: 800, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
          : filtered.length === 0 ? <EmptyState icon={<ShoppingCart />} title="Nenhuma venda registrada" action={<BtnPrimary onClick={() => { setForm(emptyForm); setModal(true) }}><Plus size={16} /> Nova Venda</BtnPrimary>} />
          : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
                <thead>
                  <tr style={{ background: '#1C1C21' }}>
                    {['Código', 'Cliente', 'Modelo', 'Valor Venda', 'Custo Total', 'Lucro', 'Margem', 'Pgto', 'Status', 'Data', ''].map(h => (
                      <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(v => {
                    const m = v.valor_venda > 0 ? ((v.lucro_estimado || 0) / v.valor_venda * 100) : 0
                    return (
                      <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '12px 14px', fontSize: 12, color: '#C8F542', fontFamily: 'monospace' }}>{v.codigo}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: '#DEDDD8' }}>{(v as any).clientes?.nome || '—'}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{v.modelo || '—'} {v.armazenamento || ''}</td>
                        <td style={{ padding: '12px 14px', fontSize: 14, color: '#C8F542', fontWeight: 700 }}>{formatCurrency(v.valor_venda)}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{formatCurrency(v.custo_total)}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: (v.lucro_estimado || 0) > 0 ? '#3DFFC0' : '#F55A5A', fontWeight: 600 }}>{formatCurrency(v.lucro_estimado)}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: m >= 15 ? '#C8F542' : '#F5C842', fontWeight: 600 }}>{formatPercent(m)}</td>
                        <td style={{ padding: '12px 14px', fontSize: 12, color: '#6B6B7A' }}>{v.forma_pagamento || '—'}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span className={`badge ${statusVendaColor(v.status_pagamento)}`}>{statusVendaLabels[v.status_pagamento] || v.status_pagamento}</span>
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: 12, color: '#6B6B7A' }}>{formatDate(v.data_venda)}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <button onClick={() => { setForm({ ...v, valor_venda: v.valor_venda, valor_custo_fornecedor: v.valor_custo_fornecedor, custo_operacional: v.custo_operacional }); setModal(true) }} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, width: 30, height: 30, cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✏</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={form.id ? 'Editar Venda' : 'Nova Venda'} size="xl">
        <div style={{ padding: 24 }}>
          {/* Live calc */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24, background: '#1C1C21', borderRadius: 12, padding: 16 }}>
            {[
              { label: 'Custo Total', value: formatCurrency(custoTotal), color: '#9898A8' },
              { label: 'Valor Venda', value: formatCurrency(vl), color: '#DEDDD8' },
              { label: 'Lucro Est.', value: formatCurrency(lucro), color: lucro > 0 ? '#3DFFC0' : '#F55A5A' },
              { label: 'Margem', value: formatPercent(margem), color: margem >= 15 ? '#C8F542' : '#F5C842' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color }}>{value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <Field label="Cliente">
              <Select value={form.cliente_id || ''} onChange={e => f('cliente_id', e.target.value)}>
                <option value="">Selecione o cliente...</option>
                {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </Select>
            </Field>
            <Field label="Produto">
              <Select value={form.produto_id || ''} onChange={e => {
                const p = produtos.find(x => x.id === e.target.value)
                f('produto_id', e.target.value)
                if (p) { f('modelo', p.modelo); f('armazenamento', p.armazenamento); f('cor', p.cor) }
              }}>
                <option value="">Selecione o produto...</option>
                {produtos.map(p => <option key={p.id} value={p.id}>{p.modelo} {p.armazenamento} {p.cor}</option>)}
              </Select>
            </Field>
            <Field label="Modelo"><Input value={form.modelo || ''} onChange={e => f('modelo', e.target.value)} placeholder="iPhone 17 Pro Max" /></Field>
            <Field label="Armazenamento"><Input value={form.armazenamento || ''} onChange={e => f('armazenamento', e.target.value)} placeholder="256GB" /></Field>
            <Field label="Cor"><Input value={form.cor || ''} onChange={e => f('cor', e.target.value)} placeholder="Titanium Natural" /></Field>
            <Field label="Forma de Pagamento">
              <Select value={form.forma_pagamento} onChange={e => f('forma_pagamento', e.target.value)}>
                {PAGAMENTOS.map(p => <option key={p} value={p}>{p}</option>)}
              </Select>
            </Field>
            <Field label="Valor da Venda (R$)" required><Input type="number" value={form.valor_venda || ''} onChange={e => f('valor_venda', e.target.value)} placeholder="0,00" step="0.01" /></Field>
            <Field label="Custo do Fornecedor (R$)"><Input type="number" value={form.valor_custo_fornecedor || ''} onChange={e => f('valor_custo_fornecedor', e.target.value)} placeholder="0,00" step="0.01" /></Field>
            <Field label="Custo Operacional (R$)"><Input type="number" value={form.custo_operacional || ''} onChange={e => f('custo_operacional', e.target.value)} placeholder="0,00" step="0.01" /></Field>
            <Field label="Status">
              <Select value={form.status_pagamento} onChange={e => f('status_pagamento', e.target.value)}>
                {STATUS_VENDA.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
            <Field label="Data da Venda"><Input type="date" value={form.data_venda || ''} onChange={e => f('data_venda', e.target.value)} /></Field>
            <Field label="Previsão de Entrega"><Input type="date" value={form.data_prevista_entrega || ''} onChange={e => f('data_prevista_entrega', e.target.value)} /></Field>
            <Field label="Responsável"><Input value={form.responsavel || ''} onChange={e => f('responsavel', e.target.value)} placeholder="Nome do responsável" /></Field>
          </div>
          <Field label="Observações">
            <textarea value={form.observacoes || ''} onChange={e => f('observacoes', e.target.value)} placeholder="Observações sobre a venda..."
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '10px 14px', fontSize: 14, width: '100%', outline: 'none', resize: 'vertical', minHeight: 72 }} />
          </Field>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <BtnGhost onClick={() => setModal(false)}>Cancelar</BtnGhost>
            <BtnPrimary onClick={save} loading={saving}>Salvar Venda</BtnPrimary>
          </div>
        </div>
      </Modal>
    </div>
  )
}
