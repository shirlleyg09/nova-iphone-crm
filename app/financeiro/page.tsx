'use client'
import { useEffect, useState } from 'react'
import { supabase, Financeiro, Cliente, Venda } from '@/lib/supabase'
import { Modal, Field, Input, Select, Textarea, BtnPrimary, BtnGhost, PageHeader, EmptyState } from '@/components/ui'
import { Plus, Wallet } from 'lucide-react'
import { statusFinanceiroLabels, formatCurrency, formatDate } from '@/lib/utils'

const STATUS = Object.entries(statusFinanceiroLabels)
const PAGAMENTOS = ['PIX', 'Cartão Crédito', 'Cartão Débito', 'Transferência', 'Boleto', 'Dinheiro']

const empty: any = {
  venda_id: '', cliente_id: '', valor_venda: '', valor_recebido: '', taxas: '0',
  custo_produto: '', custos_operacionais: '0', data_recebimento: new Date().toISOString().split('T')[0],
  forma_pagamento: 'PIX', status: 'a_receber', observacoes: '',
}

export default function FinanceiroPage() {
  const [items, setItems] = useState<Financeiro[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [vendas, setVendas] = useState<Venda[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<any>(empty)
  const [saving, setSaving] = useState(false)
  const [filterStatus, setFilterStatus] = useState('todos')

  const load = async () => {
    const [fi, cl, ve] = await Promise.all([
      supabase.from('financeiro').select('*, clientes(nome), vendas(codigo)').order('created_at', { ascending: false }),
      supabase.from('clientes').select('id, nome').order('nome'),
      supabase.from('vendas').select('id, codigo, valor_venda').order('created_at', { ascending: false }).limit(100),
    ])
    setItems(fi.data || [])
    setClientes(cl.data || [])
    setVendas(ve.data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const save = async () => {
    setSaving(true)
    const p = { ...form, valor_venda: parseFloat(form.valor_venda)||null, valor_recebido: parseFloat(form.valor_recebido)||0, taxas: parseFloat(form.taxas)||0, custo_produto: parseFloat(form.custo_produto)||0, custos_operacionais: parseFloat(form.custos_operacionais)||0, venda_id: form.venda_id||null, cliente_id: form.cliente_id||null }
    if (form.id) await supabase.from('financeiro').update(p).eq('id', form.id)
    else await supabase.from('financeiro').insert(p)
    setSaving(false); setModal(false); load()
  }
  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  const filtered = items.filter(i => filterStatus === 'todos' || i.status === filterStatus)

  const totalRecebido = items.filter(i => i.status === 'recebido').reduce((a, i) => a + (i.valor_recebido || 0), 0)
  const totalAReceber = items.filter(i => ['a_receber','recebido_parcialmente'].includes(i.status)).reduce((a, i) => a + ((i.valor_venda||0) - (i.valor_recebido||0)), 0)
  const totalLucro = items.filter(i => i.status === 'recebido').reduce((a, i) => a + (i.lucro_liquido || 0), 0)

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader title="Financeiro" description="Controle financeiro simplificado"
        action={
          <div style={{ display: 'flex', gap: 12 }}>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '9px 14px', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              <option value="todos">Todos</option>
              {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <BtnPrimary onClick={() => { setForm(empty); setModal(true) }}><Plus size={16} /> Novo Registro</BtnPrimary>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total Recebido', value: formatCurrency(totalRecebido), color: '#3DFFC0' },
          { label: 'A Receber', value: formatCurrency(totalAReceber), color: '#F5C842' },
          { label: 'Lucro Líquido', value: formatCurrency(totalLucro), color: '#C8F542' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '20px 24px' }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 8 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
          : filtered.length === 0 ? <EmptyState icon={<Wallet />} title="Nenhum registro financeiro" action={<BtnPrimary onClick={() => { setForm(empty); setModal(true) }}><Plus size={16} /> Novo Registro</BtnPrimary>} />
          : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#1C1C21' }}>
                  {['Cliente', 'Venda', 'Valor Venda', 'Recebido', 'Taxas', 'Custo', 'Lucro Líq.', 'Pgto', 'Status', 'Data', ''].map(h => (
                    <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(fi => (
                  <tr key={fi.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#DEDDD8' }}>{(fi as any).clientes?.nome || '—'}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#C8F542', fontFamily: 'monospace' }}>{(fi as any).vendas?.codigo || '—'}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{formatCurrency(fi.valor_venda)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#3DFFC0', fontWeight: 600 }}>{formatCurrency(fi.valor_recebido)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#F55A5A' }}>{formatCurrency(fi.taxas)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{formatCurrency(fi.custo_produto)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: (fi.lucro_liquido||0) > 0 ? '#C8F542' : '#F55A5A', fontWeight: 700 }}>{formatCurrency(fi.lucro_liquido)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#6B6B7A' }}>{fi.forma_pagamento || '—'}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ background: fi.status === 'recebido' ? 'rgba(200,245,66,0.08)' : fi.status === 'a_receber' ? 'rgba(245,200,66,0.08)' : 'rgba(255,255,255,0.05)', color: fi.status === 'recebido' ? '#C8F542' : fi.status === 'a_receber' ? '#F5C842' : '#9898A8', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 100, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>
                        {statusFinanceiroLabels[fi.status]}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#6B6B7A' }}>{fi.data_recebimento ? formatDate(fi.data_recebimento) : '—'}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <button onClick={() => { setForm(fi); setModal(true) }} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, width: 30, height: 30, cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✏</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={form.id ? 'Editar Registro' : 'Novo Registro Financeiro'} size="lg">
        <div style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Cliente">
              <Select value={form.cliente_id || ''} onChange={e => f('cliente_id', e.target.value)}>
                <option value="">Selecione...</option>
                {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </Select>
            </Field>
            <Field label="Venda Vinculada">
              <Select value={form.venda_id || ''} onChange={e => { f('venda_id', e.target.value); const v = vendas.find(x => x.id === e.target.value); if (v) f('valor_venda', v.valor_venda) }}>
                <option value="">Selecione...</option>
                {vendas.map(v => <option key={v.id} value={v.id}>{v.codigo} — {formatCurrency(v.valor_venda)}</option>)}
              </Select>
            </Field>
            <Field label="Valor da Venda"><Input type="number" value={form.valor_venda || ''} onChange={e => f('valor_venda', e.target.value)} placeholder="0,00" /></Field>
            <Field label="Valor Recebido"><Input type="number" value={form.valor_recebido || ''} onChange={e => f('valor_recebido', e.target.value)} placeholder="0,00" /></Field>
            <Field label="Taxas"><Input type="number" value={form.taxas || ''} onChange={e => f('taxas', e.target.value)} placeholder="0,00" /></Field>
            <Field label="Custo do Produto"><Input type="number" value={form.custo_produto || ''} onChange={e => f('custo_produto', e.target.value)} placeholder="0,00" /></Field>
            <Field label="Custos Operacionais"><Input type="number" value={form.custos_operacionais || ''} onChange={e => f('custos_operacionais', e.target.value)} placeholder="0,00" /></Field>
            <Field label="Data de Recebimento"><Input type="date" value={form.data_recebimento || ''} onChange={e => f('data_recebimento', e.target.value)} /></Field>
            <Field label="Forma de Pagamento">
              <Select value={form.forma_pagamento} onChange={e => f('forma_pagamento', e.target.value)}>
                {PAGAMENTOS.map(p => <option key={p} value={p}>{p}</option>)}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={e => f('status', e.target.value)}>
                {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Observações"><Textarea value={form.observacoes || ''} onChange={e => f('observacoes', e.target.value)} placeholder="Observações..." /></Field>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <BtnGhost onClick={() => setModal(false)}>Cancelar</BtnGhost>
            <BtnPrimary onClick={save} loading={saving}>Salvar</BtnPrimary>
          </div>
        </div>
      </Modal>
    </div>
  )
}
