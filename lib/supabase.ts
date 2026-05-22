import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types gerados do schema
export type Produto = {
  id: string
  categoria: string
  linha: string | null
  modelo: string
  variacao: 'normal' | 'plus' | 'pro' | 'pro max' | 'air' | 'SE' | null
  armazenamento: '64GB' | '128GB' | '256GB' | '512GB' | '1TB' | null
  cor: string | null
  condicao: 'novo' | 'seminovo' | 'vitrine' | 'usado' | 'lacrado'
  origem: 'nacional' | 'importado'
  garantia: string | null
  status: 'ativo' | 'inativo'
  observacoes: string | null
  created_at: string
  updated_at: string
}

export type CustoOperacional = {
  id: string
  produto_id: string
  valor_fornecedor: number
  frete: number
  transportadora: number
  seguro: number
  embalagem: number
  brinde_carregador: number
  brinde_fone: number
  brinde_pelicula: number
  brinde_capinha: number
  taxas_pagamento: number
  logistica: number
  outros_custos: number
  custo_operacional_total: number
  custo_final: number
  observacoes: string | null
  created_at: string
}

export type ComparativoPreco = {
  id: string
  produto_id: string
  canal: 'mercado_livre' | 'amazon' | 'magazine_luiza' | 'casas_bahia' | 'instagram' | 'outros' | 'nova_iphone'
  valor: number | null
  link: string | null
  data_consulta: string
  observacao: string | null
  frete_info: string | null
  condicao_produto: string | null
  garantia_canal: string | null
  created_at: string
}

export type Cliente = {
  id: string
  nome: string
  cpf_cnpj: string | null
  telefone: string | null
  whatsapp: string | null
  email: string | null
  instagram: string | null
  endereco: string | null
  cidade: string | null
  estado: string | null
  cep: string | null
  produto_interesse: string | null
  produto_comprado: string | null
  valor_negociado: number | null
  forma_pagamento: string | null
  status: string
  observacoes: string | null
  created_at: string
  updated_at: string
}

export type ClienteChecklist = {
  id: string
  cliente_id: string
  item: string
  concluido: boolean
  concluido_em: string | null
  ordem: number
}

export type Venda = {
  id: string
  codigo: string
  cliente_id: string | null
  produto_id: string | null
  modelo: string | null
  armazenamento: string | null
  cor: string | null
  valor_venda: number
  valor_custo_fornecedor: number
  custo_operacional: number
  custo_total: number
  lucro_estimado: number
  forma_pagamento: string | null
  status_pagamento: string
  status_entrega: string | null
  data_venda: string
  data_prevista_entrega: string | null
  data_entrega_realizada: string | null
  responsavel: string | null
  observacoes: string | null
  created_at: string
  clientes?: Cliente
  produtos?: Produto
}

export type Encomenda = {
  id: string
  codigo: string
  cliente_id: string | null
  produto_encomendado: string
  valor_combinado: number | null
  entrada_recebida: number
  valor_restante: number
  fornecedor_id: string | null
  status: string
  previsao_chegada: string | null
  previsao_entrega_cliente: string | null
  observacoes: string | null
  created_at: string
  clientes?: Cliente
  fornecedores?: Fornecedor
}

export type Fornecedor = {
  id: string
  nome: string
  contato: string | null
  whatsapp: string | null
  instagram: string | null
  site: string | null
  produtos_fornecidos: string | null
  prazo_medio_entrega: number | null
  formas_pagamento: string[]
  classificacao: 'excelente' | 'bom' | 'regular' | 'evitar'
  total_compras: number
  observacoes: string | null
  ativo: boolean
  created_at: string
}

export type Financeiro = {
  id: string
  venda_id: string | null
  cliente_id: string | null
  valor_venda: number | null
  valor_recebido: number
  taxas: number
  custo_produto: number
  custos_operacionais: number
  lucro_liquido: number
  data_recebimento: string | null
  forma_pagamento: string | null
  status: 'a_receber' | 'recebido_parcialmente' | 'recebido' | 'cancelado' | 'reembolsado'
  observacoes: string | null
  created_at: string
  vendas?: Venda
  clientes?: Cliente
}

export type DashboardData = {
  total_produtos: number
  sem_preco: number
  margem_baixa: number
  vendas_mes: number
  faturamento_mes: number
  lucro_mes: number
  pedidos_andamento: number
  clientes_negociacao: number
}
