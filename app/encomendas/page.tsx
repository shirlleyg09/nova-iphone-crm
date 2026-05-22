'use client'
import { useEffect, useState } from 'react'
import { supabase, Encomenda, Cliente, Fornecedor } from '@/lib/supabase'
import { Modal, Field, Input, Select, Textarea, BtnPrimary, BtnGhost, PageHeader, EmptyState } from '@/components/ui'
import { Plus, ClipboardList } from 'lucide-react'
import { statusEncomendaLabels, formatCurrency, formatDate } from '@/lib/utils'

const STATUS = Object.entries(statusEncomendaLabels)

const empty: any = {
  cliente_id: '', produto_encomendado: '', valor_combinado: '', entrada_recebida: 0,
  fornecedor_id: '', status: 'cliente_interessado', previsao_chegada: '', previsao_entrega_cliente: '', observacoes: '',
}

export default function EncomendasPage() {
  const [items, setItems] = useState<Encomenda[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<any>(empty)
  const [saving, setSaving] = useState(false)
  const [filterStatus, setFilterStatus] = useState('todos')

  const load = async () => {
    const [e, c, f] = await Promise.all([
      supabase.from('encomendas').select('*, clientes(nome), fornecedores(nome)').order('created_at', { ascending: false }),
      supabase.from('clientes').select('id, nome').order('nome'),
      supabase.from('fornecedores').select('id, nome').eq('ativo', true).order('nome'),
    ])
    setItems(e.data || [])
    setClientes(c.data || [])
    setFornecedores(f.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    setSaving(true)
    const payload = { ...form, valor_combinado: parseFloat(form.valor_combinado) || null, entrada_recebida: parseFloat(form.entrada_recebida) || 0, cliente_id: form.cliente_id || null, fornecedor_id: form.fornecedor_id || null }
    if (form.id) await supabase.from('encomendas').update(payload).eq('id', form.id)
    else await supabase.from('encomendas').insert(payload)
    setSaving(false); setModal(false); load()
  }

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))
  const filtered = items.filter(i => filterStatus === 'todos' || i.status === filterStatus)

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader title="Encomendas" description={`${items.length} encomenda(s)`}
        action={
          <div style={{ display: 'flex', gap: 12 }}>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '9px 14px', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              <option value="todos">Todos</option>
              {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <BtnPrimary onClick={() => { setForm(empty); setModal(true) }}><Plus size={16} /> Nova Encomenda</BtnPrimary>
          </div>
        }
      />

      <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
          : filtered.length === 0 ? <EmptyState icon={<ClipboardList />} title="Nenhuma encomenda" action={<BtnPrimary onClick={() => { setForm(empty); setModal(true) }}><Plus size={16} /> Nova Encomenda</BtnPrimary>} />
          : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#1C1C21' }}>
                  {['Código', 'Cliente', 'Produto', 'Valor', 'Entrada', 'Restante', 'Fornecedor', 'Status', 'Prev. Entrega', ''].map(h => (
                    <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(e => (
                  <tr key={e.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#C8F542', fontFamily: 'monospace' }}>{e.codigo}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#DEDDD8' }}>{(e as any).clientes?.nome || '—'}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{e.produto_encomendado}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#C8F542', fontWeight: 700 }}>{formatCurrency(e.valor_combinado)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#3DFFC0' }}>{formatCurrency(e.entrada_recebida)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: e.valor_restante > 0 ? '#F5C842' : '#3DFFC0', fontWeight: 600 }}>{formatCurrency(e.valor_restante)}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#9898A8' }}>{(e as any).fornecedores?.nome || '—'}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ background: 'rgba(200,245,66,0.08)', color: '#C8F542', border: '1px solid rgba(200,245,66,0.15)', borderRadius: 100, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>
                        {statusEncomendaLabels[e.status] || e.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#6B6B7A' }}>{e.previsao_entrega_cliente ? formatDate(e.previsao_entrega_cliente) : '—'}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <button onClick={() => { setForm(e); setModal(true) }} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, width: 30, height: 30, cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✏</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={form.id ? 'Editar Encomenda' : 'Nova Encomenda'} size="lg">
        <div style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Cliente">
              <Select value={form.cliente_id || ''} onChange={e => f('cliente_id', e.target.value)}>
                <option value="">Selecione...</option>
                {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </Select>
            </Field>
            <Field label="Produto Encomendado" required>
              <Input value={form.produto_encomendado || ''} onChange={e => f('produto_encomendado', e.target.value)} placeholder="iPhone 17 Pro Max 256GB..." />
            </Field>
            <Field label="Valor Combinado (R$)">
              <Input type="number" value={form.valor_combinado || ''} onChange={e => f('valor_combinado', e.target.value)} placeholder="0,00" />
            </Field>
            <Field label="Entrada Recebida (R$)">
              <Input type="number" value={form.entrada_recebida || ''} onChange={e => f('entrada_recebida', e.target.value)} placeholder="0,00" />
            </Field>
            <Field label="Fornecedor">
              <Select value={form.fornecedor_id || ''} onChange={e => f('fornecedor_id', e.target.value)}>
                <option value="">Selecione...</option>
                {fornecedores.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={e => f('status', e.target.value)}>
                {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
            <Field label="Previsão de Chegada">
              <Input type="date" value={form.previsao_chegada || ''} onChange={e => f('previsao_chegada', e.target.value)} />
            </Field>
            <Field label="Previsão de Entrega ao Cliente">
              <Input type="date" value={form.previsao_entrega_cliente || ''} onChange={e => f('previsao_entrega_cliente', e.target.value)} />
            </Field>
          </div>
          <Field label="Observações">
            <Textarea value={form.observacoes || ''} onChange={e => f('observacoes', e.target.value)} placeholder="Observações..." />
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
