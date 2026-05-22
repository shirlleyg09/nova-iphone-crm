# Nova.iPhone CRM 📱

Sistema de gestão completo para loja Apple por encomenda.

## Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript
- **Estilo**: Tailwind CSS + CSS inline (design system próprio)
- **Banco**: Supabase (PostgreSQL)
- **Deploy**: Vercel
- **Gráficos**: Recharts
- **Ícones**: Lucide React

## Módulos

1. 📊 Dashboard — KPIs em tempo real
2. 📦 Produtos — Catálogo Apple completo
3. 📈 Comparativo de Preços — Monitor de mercado por canal
4. 💰 Tabela de Preços — Preços oficiais com margens
5. 🧮 Custos Operacionais — Todos os custos por produto
6. 👥 Clientes — CRM com pipeline + checklist 24 etapas
7. 🛒 Vendas — Gestão de vendas com P&L automático
8. 📋 Encomendas — Pedidos por encomenda com entrada/restante
9. 🚚 Fornecedores — Cadastro com classificação
10. 💳 Financeiro — Controle de recebimentos
11. 📉 Relatórios — Gráficos e análises

## ⚡ Deploy em 5 Passos

### 1. Crie o banco no Supabase

1. Acesse [supabase.com](https://supabase.com) → New Project
2. Vá em **SQL Editor** → New Query
3. Cole todo o conteúdo do arquivo `supabase/schema.sql`
4. Clique em **Run**

### 2. Copie as credenciais do Supabase

No painel do Supabase:
- **Settings** → **API**
- Copie `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- Copie `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Suba para o GitHub

```bash
git init
git add .
git commit -m "feat: nova-iphone-crm completo"
git remote add origin https://github.com/SEU_USUARIO/nova-iphone-crm.git
git push -u origin main
```

### 4. Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) → **Add New Project**
2. Importe o repositório do GitHub
3. Em **Environment Variables**, adicione:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://SEU-PROJETO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = sua-chave-aqui
   ```
4. Clique em **Deploy** ✅

### 5. Acesse o sistema

Após o deploy, a Vercel gera uma URL como:  
`https://nova-iphone-crm.vercel.app`

---

## Desenvolvimento Local

```bash
# 1. Clone o projeto
git clone https://github.com/SEU_USUARIO/nova-iphone-crm.git
cd nova-iphone-crm

# 2. Instale dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais do Supabase

# 4. Rode em desenvolvimento
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

---

## Estrutura do Projeto

```
nova-iphone-crm/
├── app/
│   ├── page.tsx              # Dashboard
│   ├── produtos/             # Catálogo de produtos
│   ├── comparativo/          # Comparativo de preços
│   ├── tabela-precos/        # Tabela oficial
│   ├── custos/               # Custos operacionais
│   ├── clientes/             # CRM de clientes
│   │   └── [id]/             # Detalhes + checklist
│   ├── vendas/               # Gestão de vendas
│   ├── encomendas/           # Pedidos por encomenda
│   ├── fornecedores/         # Cadastro de fornecedores
│   ├── financeiro/           # Controle financeiro
│   └── relatorios/           # Relatórios e gráficos
├── components/
│   ├── Sidebar.tsx           # Navegação lateral
│   └── ui.tsx                # Design system (Modal, Input, Badge...)
├── lib/
│   ├── supabase.ts           # Client + TypeScript types
│   └── utils.ts              # Formatadores + status helpers
└── supabase/
    └── schema.sql            # Schema completo do banco
```

---

## Fórmulas de Preço

```
Custo Op. Total = frete + transportadora + seguro + embalagem + brindes + taxas + logística + outros
Custo Final     = valor_fornecedor + custo_op_total
Lucro Estimado  = preço_nova_iphone - custo_final
Margem de Lucro = (lucro_estimado / preço_nova_iphone) × 100
```

---

© 2025 Nova.iPhone — Sistema desenvolvido para gestão da loja
