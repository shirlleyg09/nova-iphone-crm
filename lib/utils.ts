import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR')
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null) return '—'
  return `${value.toFixed(1)}%`
}

// STATUS LABELS
export const statusClienteLabels: Record<string, string> = {
  novo_lead: 'Novo Lead',
  em_atendimento: 'Em Atendimento',
  orcamento_enviado: 'Orçamento Enviado',
  aguardando_pagamento: 'Aguardando Pagamento',
  pagamento_confirmado: 'Pagamento Confirmado',
  produto_separacao: 'Produto em Separação',
  produto_enviado: 'Produto Enviado',
  entregue: 'Entregue',
  pos_venda: 'Pós-venda',
  perdido: 'Perdido/Cancelado',
}

export const statusVendaLabels: Record<string, string> = {
  venda_criada: 'Venda Criada',
  aguardando_pagamento: 'Aguardando Pagamento',
  pagamento_parcial: 'Pagamento Parcial',
  pagamento_confirmado: 'Pagamento Confirmado',
  produto_comprado_fornecedor: 'Comprado c/ Fornecedor',
  produto_transito: 'Em Trânsito',
  produto_recebido_loja: 'Recebido pela Loja',
  produto_enviado_cliente: 'Enviado ao Cliente',
  entregue: 'Entregue',
  finalizada: 'Finalizada',
  cancelada: 'Cancelada',
}

export const statusEncomendaLabels: Record<string, string> = {
  cliente_interessado: 'Cliente Interessado',
  orcamento_enviado: 'Orçamento Enviado',
  entrada_aguardando: 'Entrada Aguardando',
  entrada_paga: 'Entrada Paga',
  produto_solicitado_fornecedor: 'Solicitado ao Fornecedor',
  produto_transito: 'Em Trânsito',
  produto_recebido: 'Produto Recebido',
  produto_conferido: 'Produto Conferido',
  produto_entregue: 'Produto Entregue',
  finalizado: 'Finalizado',
}

export const statusFinanceiroLabels: Record<string, string> = {
  a_receber: 'A Receber',
  recebido_parcialmente: 'Recebido Parcialmente',
  recebido: 'Recebido',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
}

export const classificacaoFornecedorLabels: Record<string, string> = {
  excelente: 'Excelente',
  bom: 'Bom',
  regular: 'Regular',
  evitar: 'Evitar',
}

export const canalLabels: Record<string, string> = {
  mercado_livre: 'Mercado Livre',
  amazon: 'Amazon',
  magazine_luiza: 'Magazine Luiza',
  casas_bahia: 'Casas Bahia',
  instagram: 'Instagram',
  outros: 'Outros',
  nova_iphone: 'Nova.iPhone',
}

// STATUS COLORS
export function statusClienteColor(status: string): string {
  const map: Record<string, string> = {
    novo_lead: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    em_atendimento: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    orcamento_enviado: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    aguardando_pagamento: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    pagamento_confirmado: 'bg-lime-500/10 text-lime-400 border-lime-500/20',
    produto_separacao: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    produto_enviado: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    entregue: 'bg-green-500/10 text-green-400 border-green-500/20',
    pos_venda: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    perdido: 'bg-red-500/10 text-red-400 border-red-500/20',
  }
  return map[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'
}

export function statusVendaColor(status: string): string {
  const map: Record<string, string> = {
    venda_criada: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    aguardando_pagamento: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    pagamento_parcial: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    pagamento_confirmado: 'bg-lime-500/10 text-lime-400 border-lime-500/20',
    produto_comprado_fornecedor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    produto_transito: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    produto_recebido_loja: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    produto_enviado_cliente: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    entregue: 'bg-green-500/10 text-green-400 border-green-500/20',
    finalizada: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    cancelada: 'bg-red-500/10 text-red-400 border-red-500/20',
  }
  return map[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'
}

export function classificacaoColor(c: string): string {
  const map: Record<string, string> = {
    excelente: 'bg-lime-500/10 text-lime-400 border-lime-500/20',
    bom: 'bg-green-500/10 text-green-400 border-green-500/20',
    regular: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    evitar: 'bg-red-500/10 text-red-400 border-red-500/20',
  }
  return map[c] || 'bg-gray-500/10 text-gray-400'
}

export function statusPrecoColor(s: string): string {
  const map: Record<string, string> = {
    pendente: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    custo_pendente: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    prejuizo: 'bg-red-500/10 text-red-400 border-red-500/20',
    margem_baixa: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    ok: 'bg-lime-500/10 text-lime-400 border-lime-500/20',
  }
  return map[s] || 'bg-gray-500/10 text-gray-400'
}

export function statusPrecoLabel(s: string): string {
  const map: Record<string, string> = {
    pendente: 'Pendente',
    custo_pendente: 'Custo Pendente',
    prejuizo: 'Prejuízo',
    margem_baixa: 'Margem Baixa',
    ok: 'OK',
  }
  return map[s] || s
}

// Price competitiveness
export function precificacaoStatus(novaIphone: number | null, mediaMercado: number | null): {
  label: string
  color: string
} {
  if (!novaIphone || !mediaMercado) return { label: 'Pendente', color: 'text-gray-400' }
  const diff = ((novaIphone - mediaMercado) / mediaMercado) * 100
  if (diff < -10) return { label: 'Competitivo', color: 'text-lime-400' }
  if (diff <= 5) return { label: 'Dentro do Mercado', color: 'text-blue-400' }
  if (diff <= 20) return { label: 'Revisar Preço', color: 'text-yellow-400' }
  return { label: 'Acima do Mercado', color: 'text-red-400' }
}
