-- =============================================
-- NOVA.iPHONE CRM — SUPABASE SCHEMA COMPLETO
-- Execute este arquivo no SQL Editor do Supabase
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- FORNECEDORES
-- =============================================
CREATE TABLE fornecedores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  contato TEXT,
  whatsapp TEXT,
  instagram TEXT,
  site TEXT,
  produtos_fornecidos TEXT,
  prazo_medio_entrega INTEGER, -- em dias
  formas_pagamento TEXT[],
  classificacao TEXT CHECK (classificacao IN ('excelente','bom','regular','evitar')) DEFAULT 'bom',
  total_compras NUMERIC(12,2) DEFAULT 0,
  observacoes TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PRODUTOS
-- =============================================
CREATE TABLE produtos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  categoria TEXT NOT NULL DEFAULT 'iPhone',
  linha TEXT,
  modelo TEXT NOT NULL,
  variacao TEXT CHECK (variacao IN ('normal','plus','pro','pro max','air','SE')),
  armazenamento TEXT CHECK (armazenamento IN ('64GB','128GB','256GB','512GB','1TB')),
  cor TEXT,
  condicao TEXT CHECK (condicao IN ('novo','seminovo','vitrine','usado','lacrado')) DEFAULT 'lacrado',
  origem TEXT CHECK (origem IN ('nacional','importado')) DEFAULT 'importado',
  garantia TEXT,
  status TEXT CHECK (status IN ('ativo','inativo')) DEFAULT 'ativo',
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- CUSTOS OPERACIONAIS (por produto)
-- =============================================
CREATE TABLE custos_operacionais (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  produto_id UUID REFERENCES produtos(id) ON DELETE CASCADE,
  valor_fornecedor NUMERIC(12,2) DEFAULT 0,
  frete NUMERIC(12,2) DEFAULT 0,
  transportadora NUMERIC(12,2) DEFAULT 0,
  seguro NUMERIC(12,2) DEFAULT 0,
  embalagem NUMERIC(12,2) DEFAULT 0,
  brinde_carregador NUMERIC(12,2) DEFAULT 0,
  brinde_fone NUMERIC(12,2) DEFAULT 0,
  brinde_pelicula NUMERIC(12,2) DEFAULT 0,
  brinde_capinha NUMERIC(12,2) DEFAULT 0,
  taxas_pagamento NUMERIC(12,2) DEFAULT 0,
  logistica NUMERIC(12,2) DEFAULT 0,
  outros_custos NUMERIC(12,2) DEFAULT 0,
  observacoes TEXT,
  -- calculados (stored for performance)
  custo_operacional_total NUMERIC(12,2) GENERATED ALWAYS AS (
    frete + transportadora + seguro + embalagem +
    brinde_carregador + brinde_fone + brinde_pelicula + brinde_capinha +
    taxas_pagamento + logistica + outros_custos
  ) STORED,
  custo_final NUMERIC(12,2) GENERATED ALWAYS AS (
    valor_fornecedor + frete + transportadora + seguro + embalagem +
    brinde_carregador + brinde_fone + brinde_pelicula + brinde_capinha +
    taxas_pagamento + logistica + outros_custos
  ) STORED,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- COMPARATIVO DE PREÇOS
-- =============================================
CREATE TABLE comparativo_precos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  produto_id UUID REFERENCES produtos(id) ON DELETE CASCADE,
  canal TEXT NOT NULL CHECK (canal IN ('mercado_livre','amazon','magazine_luiza','casas_bahia','instagram','outros','nova_iphone')),
  valor NUMERIC(12,2),
  link TEXT,
  data_consulta DATE DEFAULT CURRENT_DATE,
  observacao TEXT,
  frete_info TEXT,
  condicao_produto TEXT,
  garantia_canal TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Histórico de preços
CREATE TABLE historico_precos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  produto_id UUID REFERENCES produtos(id) ON DELETE CASCADE,
  canal TEXT NOT NULL,
  valor_anterior NUMERIC(12,2),
  valor_novo NUMERIC(12,2),
  alterado_em TIMESTAMPTZ DEFAULT NOW(),
  motivo TEXT
);

-- =============================================
-- CLIENTES
-- =============================================
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  cpf_cnpj TEXT,
  telefone TEXT,
  whatsapp TEXT,
  email TEXT,
  instagram TEXT,
  endereco TEXT,
  cidade TEXT,
  estado TEXT,
  cep TEXT,
  produto_interesse TEXT,
  produto_comprado TEXT,
  valor_negociado NUMERIC(12,2),
  forma_pagamento TEXT,
  status TEXT CHECK (status IN (
    'novo_lead','em_atendimento','orcamento_enviado','aguardando_pagamento',
    'pagamento_confirmado','produto_separacao','produto_enviado',
    'entregue','pos_venda','perdido'
  )) DEFAULT 'novo_lead',
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Checklist operacional do cliente
CREATE TABLE cliente_checklist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  item TEXT NOT NULL,
  concluido BOOLEAN DEFAULT false,
  concluido_em TIMESTAMPTZ,
  ordem INTEGER,
  UNIQUE(cliente_id, item)
);

-- Arquivos do cliente
CREATE TABLE cliente_arquivos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  tipo TEXT CHECK (tipo IN (
    'comprovante_pagamento','documento','nota_fiscal','contrato',
    'print_conversa','foto_produto','foto_embalagem',
    'comprovante_envio','garantia','outros'
  )),
  nome TEXT NOT NULL,
  url TEXT,
  tamanho INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- VENDAS
-- =============================================
CREATE TABLE vendas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  codigo TEXT UNIQUE NOT NULL,
  cliente_id UUID REFERENCES clientes(id),
  produto_id UUID REFERENCES produtos(id),
  modelo TEXT,
  armazenamento TEXT,
  cor TEXT,
  valor_venda NUMERIC(12,2) NOT NULL,
  valor_custo_fornecedor NUMERIC(12,2) DEFAULT 0,
  custo_operacional NUMERIC(12,2) DEFAULT 0,
  custo_total NUMERIC(12,2) GENERATED ALWAYS AS (valor_custo_fornecedor + custo_operacional) STORED,
  lucro_estimado NUMERIC(12,2) GENERATED ALWAYS AS (valor_venda - (valor_custo_fornecedor + custo_operacional)) STORED,
  forma_pagamento TEXT,
  status_pagamento TEXT CHECK (status_pagamento IN (
    'venda_criada','aguardando_pagamento','pagamento_parcial',
    'pagamento_confirmado','produto_comprado_fornecedor',
    'produto_transito','produto_recebido_loja',
    'produto_enviado_cliente','entregue','finalizada','cancelada'
  )) DEFAULT 'venda_criada',
  status_entrega TEXT,
  data_venda DATE DEFAULT CURRENT_DATE,
  data_prevista_entrega DATE,
  data_entrega_realizada DATE,
  responsavel TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ENCOMENDAS
-- =============================================
CREATE TABLE encomendas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  codigo TEXT UNIQUE,
  cliente_id UUID REFERENCES clientes(id),
  produto_encomendado TEXT NOT NULL,
  valor_combinado NUMERIC(12,2),
  entrada_recebida NUMERIC(12,2) DEFAULT 0,
  valor_restante NUMERIC(12,2) GENERATED ALWAYS AS (
    COALESCE(valor_combinado,0) - COALESCE(entrada_recebida,0)
  ) STORED,
  fornecedor_id UUID REFERENCES fornecedores(id),
  status TEXT CHECK (status IN (
    'cliente_interessado','orcamento_enviado','entrada_aguardando',
    'entrada_paga','produto_solicitado_fornecedor','produto_transito',
    'produto_recebido','produto_conferido','produto_entregue','finalizado'
  )) DEFAULT 'cliente_interessado',
  previsao_chegada DATE,
  previsao_entrega_cliente DATE,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- FINANCEIRO
-- =============================================
CREATE TABLE financeiro (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  venda_id UUID REFERENCES vendas(id),
  cliente_id UUID REFERENCES clientes(id),
  valor_venda NUMERIC(12,2),
  valor_recebido NUMERIC(12,2) DEFAULT 0,
  taxas NUMERIC(12,2) DEFAULT 0,
  custo_produto NUMERIC(12,2) DEFAULT 0,
  custos_operacionais NUMERIC(12,2) DEFAULT 0,
  lucro_liquido NUMERIC(12,2) GENERATED ALWAYS AS (
    COALESCE(valor_recebido,0) - COALESCE(taxas,0) - COALESCE(custo_produto,0) - COALESCE(custos_operacionais,0)
  ) STORED,
  data_recebimento DATE,
  forma_pagamento TEXT,
  status TEXT CHECK (status IN (
    'a_receber','recebido_parcialmente','recebido','cancelado','reembolsado'
  )) DEFAULT 'a_receber',
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX idx_produtos_status ON produtos(status);
CREATE INDEX idx_comparativo_produto ON comparativo_precos(produto_id);
CREATE INDEX idx_comparativo_canal ON comparativo_precos(canal);
CREATE INDEX idx_clientes_status ON clientes(status);
CREATE INDEX idx_vendas_status ON vendas(status_pagamento);
CREATE INDEX idx_vendas_data ON vendas(data_venda);
CREATE INDEX idx_encomendas_status ON encomendas(status);
CREATE INDEX idx_financeiro_status ON financeiro(status);

-- =============================================
-- TRIGGERS: updated_at automático
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_fornecedores BEFORE UPDATE ON fornecedores FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_produtos BEFORE UPDATE ON produtos FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_custos BEFORE UPDATE ON custos_operacionais FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_comparativo BEFORE UPDATE ON comparativo_precos FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_clientes BEFORE UPDATE ON clientes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_vendas BEFORE UPDATE ON vendas FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_encomendas BEFORE UPDATE ON encomendas FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_financeiro BEFORE UPDATE ON financeiro FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- TRIGGER: histórico de preços automático
-- =============================================
CREATE OR REPLACE FUNCTION registrar_historico_preco()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.valor IS DISTINCT FROM NEW.valor THEN
    INSERT INTO historico_precos(produto_id, canal, valor_anterior, valor_novo)
    VALUES (NEW.produto_id, NEW.canal, OLD.valor, NEW.valor);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_historico_preco
BEFORE UPDATE ON comparativo_precos
FOR EACH ROW EXECUTE FUNCTION registrar_historico_preco();

-- =============================================
-- TRIGGER: gerar código de venda
-- =============================================
CREATE OR REPLACE FUNCTION gerar_codigo_venda()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.codigo IS NULL THEN
    NEW.codigo = 'VDA-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM()*9999)::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_codigo_venda
BEFORE INSERT ON vendas
FOR EACH ROW EXECUTE FUNCTION gerar_codigo_venda();

-- =============================================
-- TRIGGER: gerar código de encomenda
-- =============================================
CREATE OR REPLACE FUNCTION gerar_codigo_encomenda()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.codigo IS NULL THEN
    NEW.codigo = 'ENC-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM()*9999)::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_codigo_encomenda
BEFORE INSERT ON encomendas
FOR EACH ROW EXECUTE FUNCTION gerar_codigo_encomenda();

-- =============================================
-- SEED: Checklist padrão (inserido via função)
-- =============================================
CREATE OR REPLACE FUNCTION criar_checklist_cliente(p_cliente_id UUID)
RETURNS VOID AS $$
DECLARE
  items TEXT[] := ARRAY[
    'Cliente cadastrado','Produto escolhido','Valor confirmado',
    'Forma de pagamento definida','Contrato/termo enviado','Pagamento recebido',
    'Comprovante anexado','Dados para nota coletados','Nota fiscal solicitada',
    'Nota fiscal emitida','Nota enviada ao cliente','Produto reservado',
    'Produto comprado com fornecedor','Produto conferido',
    'IMEI/número de série registrado','Garantia registrada',
    'Tipo de entrega definido','Frete calculado','Seguro contratado',
    'Embalagem preparada','Código de rastreio enviado',
    'Produto entregue','Pós-venda realizado','Avaliação solicitada'
  ];
  i INTEGER;
BEGIN
  FOR i IN 1..array_length(items, 1) LOOP
    INSERT INTO cliente_checklist(cliente_id, item, ordem)
    VALUES (p_cliente_id, items[i], i)
    ON CONFLICT DO NOTHING;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Trigger para criar checklist automaticamente ao criar cliente
CREATE OR REPLACE FUNCTION auto_criar_checklist()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM criar_checklist_cliente(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_auto_checklist
AFTER INSERT ON clientes
FOR EACH ROW EXECUTE FUNCTION auto_criar_checklist();

-- =============================================
-- ROW LEVEL SECURITY (básico - habilitar após auth)
-- =============================================
-- ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
-- (configure policies conforme necessidade de autenticação)

-- =============================================
-- VIEWS ÚTEIS
-- =============================================

-- View: tabela de preços consolidada
CREATE OR REPLACE VIEW vw_tabela_precos AS
SELECT
  p.id AS produto_id,
  p.modelo,
  p.variacao,
  p.armazenamento,
  p.cor,
  p.condicao,
  co.valor_fornecedor,
  co.custo_operacional_total,
  co.custo_final AS custo_total,
  cp_nova.valor AS preco_nova_iphone,
  CASE
    WHEN cp_nova.valor IS NOT NULL AND co.custo_final IS NOT NULL
    THEN cp_nova.valor - co.custo_final
    ELSE NULL
  END AS lucro_estimado,
  CASE
    WHEN cp_nova.valor IS NOT NULL AND co.custo_final IS NOT NULL AND cp_nova.valor > 0
    THEN ROUND(((cp_nova.valor - co.custo_final) / cp_nova.valor) * 100, 2)
    ELSE NULL
  END AS margem_lucro,
  CASE
    WHEN cp_nova.valor IS NULL THEN 'pendente'
    WHEN co.custo_final IS NULL THEN 'custo_pendente'
    WHEN cp_nova.valor - co.custo_final < 0 THEN 'prejuizo'
    WHEN ((cp_nova.valor - co.custo_final) / cp_nova.valor * 100) < 10 THEN 'margem_baixa'
    ELSE 'ok'
  END AS status_preco,
  p.status AS disponibilidade
FROM produtos p
LEFT JOIN custos_operacionais co ON co.produto_id = p.id
LEFT JOIN comparativo_precos cp_nova ON cp_nova.produto_id = p.id AND cp_nova.canal = 'nova_iphone'
WHERE p.status = 'ativo';

-- View: comparativo de mercado
CREATE OR REPLACE VIEW vw_comparativo_mercado AS
SELECT
  p.id AS produto_id,
  p.modelo,
  p.armazenamento,
  p.cor,
  MIN(CASE WHEN cp.canal != 'nova_iphone' THEN cp.valor END) AS menor_preco_mercado,
  MAX(CASE WHEN cp.canal != 'nova_iphone' THEN cp.valor END) AS maior_preco_mercado,
  ROUND(AVG(CASE WHEN cp.canal != 'nova_iphone' THEN cp.valor END), 2) AS media_mercado,
  MAX(CASE WHEN cp.canal = 'nova_iphone' THEN cp.valor END) AS preco_nova_iphone,
  MAX(CASE WHEN cp.canal = 'nova_iphone' THEN cp.valor END) -
    ROUND(AVG(CASE WHEN cp.canal != 'nova_iphone' THEN cp.valor END), 2) AS diff_media,
  MAX(CASE WHEN cp.canal = 'nova_iphone' THEN cp.valor END) -
    MIN(CASE WHEN cp.canal != 'nova_iphone' THEN cp.valor END) AS diff_menor
FROM produtos p
LEFT JOIN comparativo_precos cp ON cp.produto_id = p.id
GROUP BY p.id, p.modelo, p.armazenamento, p.cor;

-- View: dashboard summary
CREATE OR REPLACE VIEW vw_dashboard AS
SELECT
  (SELECT COUNT(*) FROM produtos WHERE status = 'ativo') AS total_produtos,
  (SELECT COUNT(*) FROM vw_tabela_precos WHERE status_preco = 'pendente') AS sem_preco,
  (SELECT COUNT(*) FROM vw_tabela_precos WHERE status_preco = 'margem_baixa') AS margem_baixa,
  (SELECT COUNT(*) FROM vendas WHERE data_venda >= DATE_TRUNC('month', CURRENT_DATE)) AS vendas_mes,
  (SELECT COALESCE(SUM(valor_venda),0) FROM vendas WHERE data_venda >= DATE_TRUNC('month', CURRENT_DATE)) AS faturamento_mes,
  (SELECT COALESCE(SUM(lucro_estimado),0) FROM vendas WHERE data_venda >= DATE_TRUNC('month', CURRENT_DATE)) AS lucro_mes,
  (SELECT COUNT(*) FROM encomendas WHERE status NOT IN ('finalizado','produto_entregue')) AS pedidos_andamento,
  (SELECT COUNT(*) FROM clientes WHERE status IN ('novo_lead','em_atendimento','orcamento_enviado','aguardando_pagamento')) AS clientes_negociacao;

COMMENT ON TABLE produtos IS 'Catálogo de produtos Apple';
COMMENT ON TABLE comparativo_precos IS 'Comparativo de preços por canal de mercado';
COMMENT ON TABLE custos_operacionais IS 'Custos operacionais por produto';
COMMENT ON TABLE clientes IS 'Cadastro de clientes e leads';
COMMENT ON TABLE vendas IS 'Registro de vendas realizadas';
COMMENT ON TABLE encomendas IS 'Pedidos sob encomenda';
COMMENT ON TABLE fornecedores IS 'Cadastro de fornecedores';
COMMENT ON TABLE financeiro IS 'Controle financeiro simplificado';
