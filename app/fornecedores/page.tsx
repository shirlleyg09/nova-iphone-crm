'use client'
import { useEffect, useState } from 'react'
import { supabase, Fornecedor } from '@/lib/supabase'
import { Modal, Field, Input, Select, Textarea, BtnPrimary, BtnGhost, PageHeader, EmptyState } from '@/components/ui'
import { Plus, Truck, Trash2 } from 'lucide-react'
import { classificacaoFornecedorLabels, classificacaoColor } from '@/lib/utils'

const CLASS = Object.entries(classificacaoFornecedorLabels)
const empty: Partial<Fornecedor> = { nome: '', contato: '', whatsapp: '', instagram: '', site: '', produtos_fornecidos: '', prazo_medio_entrega: undefined, formas_pagamento: [], classificacao: 'bom', observacoes: '', ativo: true }

export default function FornecedoresPage() {
  const [items, setItems] = useState<Fornecedor[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<any>(empty)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('fornecedores').select('*').order('nome')
    setItems(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const save = async () => {
    setSaving(true)
    const payload = { ...form, prazo_medio_entrega: parseInt(form.prazo_medio_entrega) || null }
    if (form.id) await supabase.from('fornecedores').update(payload).eq('id', form.id)
    else await supabase.from('fornecedores').insert(payload)
    setSaving(false); setModal(false); load()
  }

  const remove = async (id: string) => {
    if (!confirm('Excluir fornecedor?')) return
    await supabase.from('fornecedores').delete().eq('id', id)
    load()
  }

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader title="Fornecedores" description={`${items.length} fornecedor(es) cadastrado(s)`}
        action={<BtnPrimary onClick={() => { setForm(empty); setModal(true) }}><Plus size={16} /> Novo Fornecedor</BtnPrimary>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {loading ? <div style={{ gridColumn: '1/-1', padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
          : items.length === 0 ? <div style={{ gridColumn: '1/-1' }}><EmptyState icon={<Truck />} title="Nenhum fornecedor" action={<BtnPrimary onClick={() => { setForm(empty); setModal(true) }}><Plus size={16} /> Novo Fornecedor</BtnPrimary>} /></div>
          : items.map(item => (
            <div key={item.id} style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24, transition: 'border-color 0.2s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#F4F3EF', marginBottom: 4 }}>{item.nome}</div>
                  <div style={{ fontSize: 12, color: '#6B6B7A' }}>{item.whatsapp || item.instagram || 'Sem contato'}</div>
                </div>
                <span className={`badge ${classificacaoColor(item.classificacao)}`}>{classificacaoFornecedorLabels[item.classificacao]}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 3 }}>Prazo Médio</div>
                  <div style={{ fontSize: 13, color: '#DEDDD8' }}>{item.prazo_medio_entrega ? `${item.prazo_medio_entrega} dias` : '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 3 }}>Total Compras</div>
                  <div style={{ fontSize: 13, color: '#C8F542', fontWeight: 600 }}>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.total_compras || 0)}</div>
                </div>
              </div>

              {item.produtos_fornecidos && (
                <div style={{ background: '#1C1C21', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontSize: 12, color: '#9898A8' }}>
                  {item.produtos_fornecidos}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { setForm(item); setModal(true) }} style={{ flex: 1, background: 'rgba(200,245,66,0.08)', border: '1px solid rgba(200,245,66,0.15)', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', color: '#C8F542', fontSize: 12, fontWeight: 600 }}>Editar</button>
                <button onClick={() => remove(item.id)} style={{ background: 'rgba(245,90,90,0.08)', border: '1px solid rgba(245,90,90,0.15)', borderRadius: 8, width: 32, cursor: 'pointer', color: '#F55A5A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={form.id ? 'Editar Fornecedor' : 'Novo Fornecedor'} size="lg">
        <div style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Nome" required><Input value={form.nome || ''} onChange={e => f('nome', e.target.value)} placeholder="Nome do fornecedor" /></Field>
            <Field label="Contato"><Input value={form.contato || ''} onChange={e => f('contato', e.target.value)} placeholder="Nome do contato" /></Field>
            <Field label="WhatsApp"><Input value={form.whatsapp || ''} onChange={e => f('whatsapp', e.target.value)} placeholder="(00) 00000-0000" /></Field>
            <Field label="Instagram / Site"><Input value={form.instagram || ''} onChange={e => f('instagram', e.target.value)} placeholder="@fornecedor ou https://..." /></Field>
            <Field label="Prazo Médio (dias)"><Input type="number" value={form.prazo_medio_entrega || ''} onChange={e => f('prazo_medio_entrega', e.target.value)} placeholder="7" /></Field>
            <Field label="Classificação">
              <Select value={form.classificacao || 'bom'} onChange={e => f('classificacao', e.target.value)}>
                {CLASS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Produtos Fornecidos">
            <Input value={form.produtos_fornecidos || ''} onChange={e => f('produtos_fornecidos', e.target.value)} placeholder="iPhone 17, iPhone 16, AirPods..." />
          </Field>
          <Field label="Observações">
            <Textarea value={form.observacoes || ''} onChange={e => f('observacoes', e.target.value)} placeholder="Observações sobre o fornecedor..." />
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
