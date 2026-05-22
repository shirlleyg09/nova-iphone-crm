'use client'
import { useEffect, useState } from 'react'
import { supabase, Cliente } from '@/lib/supabase'
import { Modal, Field, Input, Select, Textarea, BtnPrimary, BtnGhost, PageHeader, EmptyState } from '@/components/ui'
import { Plus, Users, CheckSquare, ChevronRight } from 'lucide-react'
import { statusClienteLabels, statusClienteColor, formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'

const STATUS_OPTS = Object.entries(statusClienteLabels)
const PAGAMENTOS = ['PIX', 'Cartão Crédito', 'Cartão Débito', 'Transferência', 'Boleto', 'Dinheiro', 'Parcelado']

const emptyForm: Partial<Cliente> = {
  nome: '', cpf_cnpj: '', telefone: '', whatsapp: '', email: '', instagram: '',
  endereco: '', cidade: '', estado: '', cep: '', produto_interesse: '',
  produto_comprado: '', valor_negociado: undefined, forma_pagamento: 'PIX',
  status: 'novo_lead', observacoes: '',
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<Partial<Cliente>>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('todos')

  const load = async () => {
    const { data } = await supabase.from('clientes').select('*').order('created_at', { ascending: false })
    setClientes(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    setSaving(true)
    if ((form as any).id) {
      await supabase.from('clientes').update(form).eq('id', (form as any).id)
    } else {
      await supabase.from('clientes').insert(form)
    }
    setSaving(false)
    setModal(false)
    load()
  }

  const f = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }))

  const filtered = clientes.filter(c => {
    const matchSearch = `${c.nome} ${c.whatsapp} ${c.email} ${c.produto_interesse}`.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'todos' || c.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader
        title="Clientes"
        description={`${clientes.length} cliente(s) cadastrado(s)`}
        action={
          <div style={{ display: 'flex', gap: 12 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar cliente..."
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '9px 14px', fontSize: 13, outline: 'none', width: 200 }} />
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '9px 14px', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              <option value="todos">Todos os Status</option>
              {STATUS_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <BtnPrimary onClick={() => { setForm(emptyForm); setModal(true) }}><Plus size={16} /> Novo Cliente</BtnPrimary>
          </div>
        }
      />

      {/* KPI bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total', value: clientes.length, color: '#C8F542' },
          { label: 'Em Negociação', value: clientes.filter(c => ['novo_lead','em_atendimento','orcamento_enviado'].includes(c.status)).length, color: '#F5C842' },
          { label: 'Aguardando Pgto', value: clientes.filter(c => c.status === 'aguardando_pagamento').length, color: '#F59842' },
          { label: 'Entregues', value: clientes.filter(c => c.status === 'entregue').length, color: '#3DFFC0' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '16px 20px' }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 8 }}>{label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
          : filtered.length === 0 ? <EmptyState icon={<Users />} title="Nenhum cliente encontrado" action={<BtnPrimary onClick={() => { setForm(emptyForm); setModal(true) }}><Plus size={16} /> Novo Cliente</BtnPrimary>} />
          : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#1C1C21' }}>
                  {['Nome', 'WhatsApp', 'Produto de Interesse', 'Valor Neg.', 'Pagamento', 'Status', 'Data', ''].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '13px 16px', fontSize: 14, color: '#F4F3EF', fontWeight: 600 }}>{c.nome}</td>
                    <td style={{ padding: '13px 16px', fontSize: 13, color: '#9898A8' }}>{c.whatsapp || c.telefone || '—'}</td>
                    <td style={{ padding: '13px 16px', fontSize: 13, color: '#9898A8' }}>{c.produto_interesse || '—'}</td>
                    <td style={{ padding: '13px 16px', fontSize: 13, color: '#C8F542', fontWeight: 700 }}>{c.valor_negociado ? formatCurrency(c.valor_negociado) : '—'}</td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: '#6B6B7A' }}>{c.forma_pagamento || '—'}</td>
                    <td style={{ padding: '13px 16px' }}>
                      <span className={`badge ${statusClienteColor(c.status)}`}>{statusClienteLabels[c.status] || c.status}</span>
                    </td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: '#6B6B7A' }}>{formatDate(c.created_at)}</td>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => { setForm(c); setModal(true) }} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✏</button>
                        <Link href={`/clientes/${c.id}`} style={{ background: 'rgba(200,245,66,0.08)', border: '1px solid rgba(200,245,66,0.15)', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', color: '#C8F542', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
                          <ChevronRight size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={(form as any).id ? 'Editar Cliente' : 'Novo Cliente'} size="xl">
        <div style={{ padding: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: '#6B6B7A', marginBottom: 12 }}>Dados Pessoais</div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <Field label="Nome Completo" required><Input value={form.nome || ''} onChange={e => f('nome', e.target.value)} placeholder="Nome do cliente" /></Field>
            <Field label="CPF/CNPJ"><Input value={form.cpf_cnpj || ''} onChange={e => f('cpf_cnpj', e.target.value)} placeholder="000.000.000-00" /></Field>
            <Field label="Status">
              <Select value={form.status || 'novo_lead'} onChange={e => f('status', e.target.value)}>
                {STATUS_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <Field label="Telefone"><Input value={form.telefone || ''} onChange={e => f('telefone', e.target.value)} placeholder="(00) 00000-0000" /></Field>
            <Field label="WhatsApp"><Input value={form.whatsapp || ''} onChange={e => f('whatsapp', e.target.value)} placeholder="(00) 00000-0000" /></Field>
            <Field label="E-mail"><Input value={form.email || ''} onChange={e => f('email', e.target.value)} placeholder="email@exemplo.com" /></Field>
            <Field label="Instagram"><Input value={form.instagram || ''} onChange={e => f('instagram', e.target.value)} placeholder="@usuario" /></Field>
            <Field label="CEP"><Input value={form.cep || ''} onChange={e => f('cep', e.target.value)} placeholder="00000-000" /></Field>
            <Field label="Estado"><Input value={form.estado || ''} onChange={e => f('estado', e.target.value)} placeholder="SP" /></Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 16 }}>
            <Field label="Endereço"><Input value={form.endereco || ''} onChange={e => f('endereco', e.target.value)} placeholder="Rua, número, bairro" /></Field>
            <Field label="Cidade"><Input value={form.cidade || ''} onChange={e => f('cidade', e.target.value)} placeholder="São Paulo" /></Field>
          </div>

          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: '#6B6B7A', marginBottom: 12, marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>Dados Comerciais</div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <Field label="Produto de Interesse"><Input value={form.produto_interesse || ''} onChange={e => f('produto_interesse', e.target.value)} placeholder="iPhone 17 Pro Max 256GB" /></Field>
            <Field label="Valor Negociado">
              <Input type="number" value={form.valor_negociado || ''} onChange={e => f('valor_negociado', parseFloat(e.target.value))} placeholder="0,00" />
            </Field>
            <Field label="Forma de Pagamento">
              <Select value={form.forma_pagamento || ''} onChange={e => f('forma_pagamento', e.target.value)}>
                {PAGAMENTOS.map(p => <option key={p} value={p}>{p}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Observações">
            <Textarea value={form.observacoes || ''} onChange={e => f('observacoes', e.target.value)} placeholder="Informações adicionais sobre o cliente..." />
          </Field>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
            <BtnGhost onClick={() => setModal(false)}>Cancelar</BtnGhost>
            <BtnPrimary onClick={save} loading={saving}>Salvar Cliente</BtnPrimary>
          </div>
        </div>
      </Modal>
    </div>
  )
}
