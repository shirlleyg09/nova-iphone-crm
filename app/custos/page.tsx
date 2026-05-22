'use client'
import { useEffect, useState } from 'react'
import { supabase, Produto, CustoOperacional } from '@/lib/supabase'
import { Modal, Field, Input, Textarea, BtnPrimary, BtnGhost, PageHeader } from '@/components/ui'
import { Plus, Pencil } from 'lucide-react'
import { formatCurrency, formatPercent } from '@/lib/utils'

type ProdutoComCusto = Produto & { custo?: CustoOperacional | null, preco_nova_iphone?: number | null }

const emptyCusto = {
  valor_fornecedor: 0, frete: 0, transportadora: 0, seguro: 0, embalagem: 0,
  brinde_carregador: 0, brinde_fone: 0, brinde_pelicula: 0, brinde_capinha: 0,
  taxas_pagamento: 0, logistica: 0, outros_custos: 0, observacoes: '',
}

export default function CustosPage() {
  const [produtos, setProdutos] = useState<ProdutoComCusto[]>([])
  const [selected, setSelected] = useState<ProdutoComCusto | null>(null)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<any>(emptyCusto)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data: prods } = await supabase.from('produtos').select('*').eq('status', 'ativo').order('modelo')
    const { data: custos } = await supabase.from('custos_operacionais').select('*')
    const { data: precos } = await supabase.from('comparativo_precos').select('*').eq('canal', 'nova_iphone')
    
    const custoMap = new Map((custos || []).map(c => [c.produto_id, c]))
    const precoMap = new Map((precos || []).map(p => [p.produto_id, p.valor]))
    
    setProdutos((prods || []).map(p => ({
      ...p,
      custo: custoMap.get(p.id) || null,
      preco_nova_iphone: precoMap.get(p.id) || null,
    })))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openEdit = (p: ProdutoComCusto) => {
    setSelected(p)
    setForm(p.custo ? { ...p.custo } : { ...emptyCusto, produto_id: p.id })
    setModal(true)
  }

  const save = async () => {
    setSaving(true)
    const payload = { ...form, produto_id: selected?.id }
    if (form.id) {
      await supabase.from('custos_operacionais').update(payload).eq('id', form.id)
    } else {
      await supabase.from('custos_operacionais').insert(payload)
    }
    setSaving(false)
    setModal(false)
    load()
  }

  const f = (k: string, v: any) => setForm((prev: any) => ({ ...prev, [k]: parseFloat(v) || 0 }))

  // Calculate live totals in modal
  const custoOp = (form.frete||0) + (form.transportadora||0) + (form.seguro||0) + (form.embalagem||0) +
    (form.brinde_carregador||0) + (form.brinde_fone||0) + (form.brinde_pelicula||0) + (form.brinde_capinha||0) +
    (form.taxas_pagamento||0) + (form.logistica||0) + (form.outros_custos||0)
  const custoFinal = (form.valor_fornecedor||0) + custoOp
  const preco = selected?.preco_nova_iphone || 0
  const lucro = preco - custoFinal
  const margem = preco > 0 ? (lucro / preco) * 100 : 0

  const costField = (label: string, key: string, isGift = false) => (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.2, color: isGift ? '#3DFFC0' : '#6B6B7A', marginBottom: 4 }}>{label}</div>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: '#6B6B7A' }}>R$</span>
        <input
          type="number" step="0.01" min="0"
          value={form[key] || ''}
          onChange={e => f(key, e.target.value)}
          placeholder="0,00"
          style={{ background: '#1C1C21', border: `1px solid ${isGift ? 'rgba(61,255,192,0.15)' : 'rgba(255,255,255,0.08)'}`, borderRadius: 10, color: '#DEDDD8', padding: '9px 12px 9px 32px', fontSize: 13, width: '100%', outline: 'none' }}
        />
      </div>
    </div>
  )

  return (
    <div style={{ padding: '40px 48px' }}>
      <PageHeader title="Custos Operacionais" description="Registre todos os custos por produto para calcular margens precisas" />

      <div style={{ background: '#111114', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6B6B7A' }}>Carregando...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#1C1C21' }}>
                {['Produto', 'Arm.', 'Fornecedor', 'Custo Op.', 'Custo Total', 'Preço Nova.iPhone', 'Lucro Est.', 'Margem', 'Status', ''].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {produtos.map(p => {
                const c = p.custo
                const preco = p.preco_nova_iphone || 0
                const custoTotal = c?.custo_final || 0
                const lucro = preco - custoTotal
                const margem = preco > 0 ? (lucro / preco) * 100 : 0
                const hasCusto = !!c

                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: '#F4F3EF', fontWeight: 600 }}>{p.modelo}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#C8F542', fontWeight: 600 }}>{p.armazenamento || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#9898A8' }}>{c ? formatCurrency(c.valor_fornecedor) : <span style={{ color: '#6B6B7A', fontSize: 11 }}>—</span>}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#9898A8' }}>{c ? formatCurrency(c.custo_operacional_total) : '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#DEDDD8', fontWeight: 600 }}>{c ? formatCurrency(custoTotal) : '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: '#C8F542', fontWeight: 700 }}>{preco ? formatCurrency(preco) : <span style={{ fontSize: 11, color: '#6B6B7A' }}>Sem preço</span>}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: lucro > 0 ? '#3DFFC0' : '#F55A5A', fontWeight: 600 }}>{c && preco ? formatCurrency(lucro) : '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: margem >= 15 ? '#C8F542' : '#F5C842', fontWeight: 700 }}>{c && preco ? formatPercent(margem) : '—'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: hasCusto ? 'rgba(200,245,66,0.08)' : 'rgba(245,200,66,0.08)', color: hasCusto ? '#C8F542' : '#F5C842', border: `1px solid ${hasCusto ? 'rgba(200,245,66,0.2)' : 'rgba(245,200,66,0.2)'}`, borderRadius: 100, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>
                        {hasCusto ? 'Definido' : 'Pendente'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => openEdit(p)} style={{ background: 'rgba(200,245,66,0.08)', border: '1px solid rgba(200,245,66,0.15)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', color: '#C8F542', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Pencil size={12} /> {hasCusto ? 'Editar' : 'Definir'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={`Custos — ${selected?.modelo} ${selected?.armazenamento}`} size="lg">
        <div style={{ padding: 24 }}>
          {/* Live calculation bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24, background: '#1C1C21', borderRadius: 12, padding: 16 }}>
            {[
              { label: 'Custo Op.', value: formatCurrency(custoOp), color: '#9898A8' },
              { label: 'Custo Final', value: formatCurrency(custoFinal), color: '#DEDDD8' },
              { label: 'Lucro Est.', value: formatCurrency(lucro), color: lucro > 0 ? '#3DFFC0' : '#F55A5A' },
              { label: 'Margem', value: formatPercent(margem), color: margem >= 15 ? '#C8F542' : '#F5C842' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color }}>{value}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: '#6B6B7A', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Custo Principal</div>
          <div style={{ marginBottom: 20 }}>
            {costField('Valor do Fornecedor', 'valor_fornecedor')}
          </div>

          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: '#6B6B7A', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Custos Operacionais</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
            {costField('Frete', 'frete')}
            {costField('Transportadora', 'transportadora')}
            {costField('Seguro', 'seguro')}
            {costField('Embalagem', 'embalagem')}
            {costField('Taxas de Pagamento', 'taxas_pagamento')}
            {costField('Logística', 'logistica')}
            {costField('Outros Custos', 'outros_custos')}
          </div>

          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, color: '#3DFFC0', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid rgba(61,255,192,0.15)' }}>🎁 Brindes</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {costField('Carregador', 'brinde_carregador', true)}
            {costField('Fone de Ouvido', 'brinde_fone', true)}
            {costField('Película', 'brinde_pelicula', true)}
            {costField('Capinha', 'brinde_capinha', true)}
          </div>

          <Field label="Observações">
            <textarea
              value={form.observacoes || ''}
              onChange={e => setForm((p: any) => ({ ...p, observacoes: e.target.value }))}
              placeholder="Informações adicionais sobre os custos..."
              style={{ background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#DEDDD8', padding: '10px 14px', fontSize: 14, width: '100%', outline: 'none', resize: 'vertical', minHeight: 72 }}
            />
          </Field>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <BtnGhost onClick={() => setModal(false)}>Cancelar</BtnGhost>
            <BtnPrimary onClick={save} loading={saving}>Salvar Custos</BtnPrimary>
          </div>
        </div>
      </Modal>
    </div>
  )
}
