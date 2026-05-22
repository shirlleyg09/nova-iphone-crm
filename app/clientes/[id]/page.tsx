'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase, Cliente, ClienteChecklist } from '@/lib/supabase'
import { BtnPrimary, BtnGhost, Field, Input, Select } from '@/components/ui'
import { ArrowLeft, CheckSquare, Square, User } from 'lucide-react'
import { statusClienteLabels, statusClienteColor, formatCurrency, formatDate } from '@/lib/utils'

export default function ClienteDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [checklist, setChecklist] = useState<ClienteChecklist[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editStatus, setEditStatus] = useState('')

  const load = async () => {
    const [{ data: c }, { data: ch }] = await Promise.all([
      supabase.from('clientes').select('*').eq('id', id as string).single(),
      supabase.from('cliente_checklist').select('*').eq('cliente_id', id as string).order('ordem'),
    ])
    setCliente(c)
    setChecklist(ch || [])
    setEditStatus(c?.status || '')
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  const toggleCheck = async (item: ClienteChecklist) => {
    const updated = !item.concluido
    await supabase.from('cliente_checklist').update({
      concluido: updated,
      concluido_em: updated ? new Date().toISOString() : null,
    }).eq('id', item.id)
    setChecklist(prev => prev.map(c => c.id === item.id ? { ...c, concluido: updated } : c))
  }

  const updateStatus = async () => {
    setSaving(true)
    await supabase.from('clientes').update({ status: editStatus }).eq('id', id as string)
    setCliente(prev => prev ? { ...prev, status: editStatus } : prev)
    setSaving(false)
  }

  const concluidos = checklist.filter(c => c.concluido).length
  const pct = checklist.length > 0 ? Math.round((concluidos / checklist.length) * 100) : 0

  if (loading) return <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
  if (!cliente) return <div style={{ padding: 48, textAlign: 'center', color: '#F55A5A' }}>Cliente não encontrado</div>

  return (
    <div style={{ padding: '40px 48px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <button onClick={() => router.back()} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <ArrowLeft size={14} /> Voltar
        </button>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#F4F3EF', letterSpacing: -0.5, margin: 0 }}>{cliente.nome}</h1>
          <div style={{ fontSize: 13, color: '#6B6B7A', marginTop: 2 }}>
            {cliente.whatsapp || cliente.email || 'Sem contato'} • Cadastrado em {formatDate(cliente.created_at)}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
          <select value={editStatus} onChange={e => setEditStatus(e.target.value)}
            style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '9px 14px', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
            {Object.entries(statusClienteLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <BtnPrimary onClick={updateStatus} loading={saving}>Salvar Status</BtnPrimary>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        {/* Dados do cliente */}
        <div>
          <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: '#6B6B7A', marginBottom: 20 }}>Dados Pessoais</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { label: 'Nome', value: cliente.nome },
                { label: 'CPF/CNPJ', value: cliente.cpf_cnpj },
                { label: 'Telefone', value: cliente.telefone },
                { label: 'WhatsApp', value: cliente.whatsapp },
                { label: 'E-mail', value: cliente.email },
                { label: 'Instagram', value: cliente.instagram },
                { label: 'Endereço', value: cliente.endereco },
                { label: 'Cidade/Estado', value: `${cliente.cidade || ''} ${cliente.estado || ''}`.trim() || '—' },
                { label: 'CEP', value: cliente.cep },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, color: value ? '#DEDDD8' : '#3E3E46' }}>{value || '—'}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: '#6B6B7A', marginBottom: 20 }}>Dados Comerciais</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              {[
                { label: 'Produto de Interesse', value: cliente.produto_interesse },
                { label: 'Produto Comprado', value: cliente.produto_comprado },
                { label: 'Valor Negociado', value: cliente.valor_negociado ? formatCurrency(cliente.valor_negociado) : null },
                { label: 'Forma de Pagamento', value: cliente.forma_pagamento },
                { label: 'Status', value: statusClienteLabels[cliente.status] },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, color: label === 'Valor Negociado' ? '#C8F542' : '#DEDDD8', fontWeight: label === 'Valor Negociado' ? 700 : 400 }}>{value || '—'}</div>
                </div>
              ))}
            </div>
            {cliente.observacoes && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 6 }}>Observações</div>
                <div style={{ fontSize: 13, color: '#9898A8', lineHeight: 1.6 }}>{cliente.observacoes}</div>
              </div>
            )}
          </div>
        </div>

        {/* Checklist */}
        <div>
          <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#F4F3EF' }}>Checklist Operacional</span>
                <span style={{ fontSize: 13, color: '#C8F542', fontWeight: 700 }}>{concluidos}/{checklist.length}</span>
              </div>
              {/* Progress bar */}
              <div style={{ height: 4, background: '#2A2A32', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #C8F542, #3DFFC0)', borderRadius: 2, transition: 'width 0.3s' }} />
              </div>
              <div style={{ fontSize: 11, color: '#6B6B7A', marginTop: 6 }}>{pct}% concluído</div>
            </div>
            <div style={{ maxHeight: 'calc(100vh - 340px)', overflowY: 'auto' }}>
              {checklist.map(item => (
                <div key={item.id} onClick={() => toggleCheck(item)} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px',
                  borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer',
                  background: item.concluido ? 'rgba(200,245,66,0.03)' : 'transparent',
                  transition: 'background 0.15s',
                }}>
                  <div style={{ color: item.concluido ? '#C8F542' : '#3E3E46', flexShrink: 0 }}>
                    {item.concluido ? <CheckSquare size={16} /> : <Square size={16} />}
                  </div>
                  <span style={{ fontSize: 13, color: item.concluido ? '#9898A8' : '#DEDDD8', textDecoration: item.concluido ? 'line-through' : 'none', flex: 1 }}>
                    {item.item}
                  </span>
                  {item.concluido_em && (
                    <span style={{ fontSize: 10, color: '#3E3E46' }}>{formatDate(item.concluido_em)}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
