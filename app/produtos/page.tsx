'use client'
import { useEffect, useState } from 'react'
import { supabase, Produto } from '@/lib/supabase'
import { Modal, Field, Input, Select, Textarea, BtnPrimary, BtnGhost, PageHeader, EmptyState } from '@/components/ui'
import { Plus, Pencil, Trash2, Package } from 'lucide-react'

const VARIACOES = ['normal', 'plus', 'pro', 'pro max', 'air', 'SE']
const ARMAZENAMENTOS = ['64GB', '128GB', '256GB', '512GB', '1TB']
const CONDICOES = ['lacrado', 'novo', 'seminovo', 'vitrine', 'usado']
const ORIGENS = ['importado', 'nacional']
const CORES = ['Preto', 'Branco', 'Azul', 'Verde', 'Roxo', 'Dourado', 'Rosa', 'Vermelho', 'Amarelo', 'Prata', 'Titanium Natural', 'Titanium Preto', 'Titanium Branco', 'Titanium Desert']

const empty: Partial<Produto> = {
  categoria: 'iPhone', linha: '', modelo: '', variacao: 'pro',
  armazenamento: '128GB', cor: '', condicao: 'lacrado',
  origem: 'importado', garantia: '1 ano Apple', status: 'ativo', observacoes: '',
}

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = async () => {
    const { data } = await supabase.from('produtos').select('*').order('created_at', { ascending: false })
    setProdutos(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openNew = () => { setForm(empty); setModal(true) }
  const openEdit = (p: Produto) => { setForm(p); setModal(true) }

  const save = async () => {
    setSaving(true)
    if ((form as any).id) {
      await supabase.from('produtos').update(form).eq('id', (form as any).id)
    } else {
      await supabase.from('produtos').insert(form)
    }
    setSaving(false)
    setModal(false)
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('Excluir produto?')) return
    await supabase.from('produtos').delete().eq('id', id)
    load()
  }

  const f = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }))

  const filtered = produtos.filter(p =>
    `${p.modelo} ${p.variacao} ${p.armazenamento} ${p.cor}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader
        title="Produtos"
        description={`${produtos.length} produto(s) cadastrado(s)`}
        action={
          <div style={{ display: 'flex', gap: 12 }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar produto..."
              style={{
                background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10, color: '#DEDDD8', padding: '9px 14px',
                fontSize: 13, outline: 'none', width: 220,
              }}
            />
            <BtnPrimary onClick={openNew}><Plus size={16} /> Novo Produto</BtnPrimary>
          </div>
        }
      />

      <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Package />} title="Nenhum produto encontrado" description="Cadastre seu primeiro produto Apple." action={<BtnPrimary onClick={openNew}><Plus size={16} /> Cadastrar Produto</BtnPrimary>} />
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#1C1C21' }}>
                {['Categoria', 'Modelo', 'Variação', 'Armazenamento', 'Cor', 'Condição', 'Origem', 'Garantia', 'Status', ''].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#6B6B7A' }}>{p.categoria}</td>
                  <td style={{ padding: '12px 16px', fontSize: 14, color: '#F4F3EF', fontWeight: 600 }}>{p.modelo}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#9898A8', textTransform: 'capitalize' }}>{p.variacao || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#C8F542', fontWeight: 600 }}>{p.armazenamento || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#9898A8' }}>{p.cor || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12 }}>
                    <span style={{ background: 'rgba(61,255,192,0.08)', color: '#3DFFC0', border: '1px solid rgba(61,255,192,0.15)', borderRadius: 100, padding: '2px 8px', textTransform: 'capitalize' }}>{p.condicao}</span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#6B6B7A', textTransform: 'capitalize' }}>{p.origem}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#9898A8' }}>{p.garantia || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      background: p.status === 'ativo' ? 'rgba(200,245,66,0.08)' : 'rgba(245,90,90,0.08)',
                      color: p.status === 'ativo' ? '#C8F542' : '#F55A5A',
                      border: `1px solid ${p.status === 'ativo' ? 'rgba(200,245,66,0.2)' : 'rgba(245,90,90,0.2)'}`,
                      borderRadius: 100, padding: '2px 8px', fontSize: 11, fontWeight: 600,
                    }}>{p.status}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(p)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', color: '#9898A8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pencil size={14} /></button>
                      <button onClick={() => remove(p.id)} style={{ background: 'rgba(245,90,90,0.08)', border: '1px solid rgba(245,90,90,0.15)', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', color: '#F55A5A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={(form as any).id ? 'Editar Produto' : 'Novo Produto'} size="lg">
        <div style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <Field label="Categoria" required>
              <Input value={form.categoria || ''} onChange={e => f('categoria', e.target.value)} placeholder="iPhone, iPad, Mac..." />
            </Field>
            <Field label="Linha">
              <Input value={form.linha || ''} onChange={e => f('linha', e.target.value)} placeholder="iPhone 17, iPhone 16..." />
            </Field>
            <Field label="Modelo" required>
              <Input value={form.modelo || ''} onChange={e => f('modelo', e.target.value)} placeholder="iPhone 17 Pro Max" />
            </Field>
            <Field label="Variação">
              <Select value={form.variacao || ''} onChange={e => f('variacao', e.target.value)}>
                <option value="">Selecione...</option>
                {VARIACOES.map(v => <option key={v} value={v}>{v}</option>)}
              </Select>
            </Field>
            <Field label="Armazenamento">
              <Select value={form.armazenamento || ''} onChange={e => f('armazenamento', e.target.value)}>
                <option value="">Selecione...</option>
                {ARMAZENAMENTOS.map(a => <option key={a} value={a}>{a}</option>)}
              </Select>
            </Field>
            <Field label="Cor">
              <Select value={form.cor || ''} onChange={e => f('cor', e.target.value)}>
                <option value="">Selecione...</option>
                {CORES.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Condição">
              <Select value={form.condicao || ''} onChange={e => f('condicao', e.target.value as any)}>
                {CONDICOES.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Origem">
              <Select value={form.origem || ''} onChange={e => f('origem', e.target.value as any)}>
                {ORIGENS.map(o => <option key={o} value={o}>{o}</option>)}
              </Select>
            </Field>
            <Field label="Garantia">
              <Input value={form.garantia || ''} onChange={e => f('garantia', e.target.value)} placeholder="1 ano Apple" />
            </Field>
            <Field label="Status">
              <Select value={form.status || 'ativo'} onChange={e => f('status', e.target.value)}>
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </Select>
            </Field>
          </div>
          <Field label="Observações">
            <Textarea value={form.observacoes || ''} onChange={e => f('observacoes', e.target.value)} placeholder="Informações adicionais..." />
          </Field>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <BtnGhost onClick={() => setModal(false)}>Cancelar</BtnGhost>
            <BtnPrimary onClick={save} loading={saving}>Salvar Produto</BtnPrimary>
          </div>
        </div>
      </Modal>
    </div>
  )
}
