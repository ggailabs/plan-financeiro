# 🗂 Projeto: Sistema Financeiro Multi-Tenant Integrado ao WhatsApp

-- Enums
create type ciclo_enum as enum ('7D','15D','30D','MENSAL');
create type status_user_enum as enum ('ATIVO','INATIVO');
create type tipo_mov_enum as enum ('RECEITA','DESPESA');
create type sub_status_enum as enum ('ATIVO','CANCELADO','PENDENTE');
create type recorrencia_enum as enum ('UNICO','MENSAL','ANUAL');
create type status_meta_enum as enum ('ATIVA','CONCLUIDA','CANCELADA');
create type tipo_balanco_enum as enum ('ATIVO','PASSIVO');

-- Núcleo
create table tenant (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  plano text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table usuario (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenant(id) on delete cascade,
  nome text not null,
  email text,
  google_sub text, -- subj do Google
  whatsapp text unique,
  whatsapp_verified_at timestamptz,
  ciclo_fechamento ciclo_enum not null default 'MENSAL',
  tz text not null default 'America/Cuiaba',
  status status_user_enum not null default 'ATIVO',
  subscription_status sub_status_enum not null default 'PENDENTE',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on usuario(tenant_id);
create index on usuario(subscription_status);

-- Dados de referência
create table metodo_pagamento (
  id serial primary key,
  nome text unique not null -- dinheiro, débito, crédito, pix, boleto, transf
);

create table categoria (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenant(id) on delete cascade,
  nome text not null,
  tipo tipo_mov_enum not null,  -- RECEITA/DESPESA
  parent_id uuid references categoria(id) on delete set null
);
create unique index on categoria(tenant_id, nome, tipo);

create table regra_classificacao (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenant(id) on delete cascade,
  padrao text not null,         -- "mercado", "uber", "farmácia"
  categoria_id uuid not null references categoria(id) on delete cascade,
  peso int not null default 1
);
create index on regra_classificacao(tenant_id);
create index on regra_classificacao(categoria_id);

-- Orçamento e lançamentos
create table orcamento (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  categoria_id uuid not null references categoria(id) on delete cascade,
  mes int not null check (mes between 1 and 12),
  ano int not null,
  limite numeric(14,2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (usuario_id, categoria_id, mes, ano)
);
create index on orcamento(usuario_id, mes, ano);

create table lancamento (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  data date not null,
  categoria_id uuid references categoria(id) on delete set null,
  descricao text,
  valor numeric(14,2) not null check (valor >= 0),
  tipo tipo_mov_enum not null, -- RECEITA/DESPESA
  metodo_pagamento_id int references metodo_pagamento(id) on delete set null,
  observacao text,
  raw_msg text,                 -- mensagem original
  origem text not null default 'whatsapp',
  msg_hash text,                -- idempotência
  created_at timestamptz not null default now()
);
create index on lancamento(usuario_id, data);
create index on lancamento(categoria_id);
create index on lancamento(msg_hash);

-- Materialized view (executado mensal)
-- (criar via migração separada se preferir)
-- create materialized view mv_lancamentos_mensal as
-- select usuario_id,
--        date_trunc('month', data)::date as mes_ref,
--        categoria_id,
--        tipo,
--        sum(valor) as total
-- from lancamento
-- group by 1,2,3,4;

-- Fechamento e notificações
create table fechamento (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  periodo_inicio date not null,
  periodo_fim date not null,
  gerado_em timestamptz not null default now(),
  resumo jsonb not null
);
create index on fechamento(usuario_id, periodo_fim);

create table notificacao (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  tipo text not null,       -- ex: ALERTA_ORCAMENTO, FECHAMENTO
  payload jsonb not null,
  enviado_em timestamptz
);
create index on notificacao(usuario_id, enviado_em);

-- Metas / compromissos / sonhos (fase 2)
create table meta_financeira (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  titulo text not null,
  valor_alvo numeric(14,2) not null,
  data_alvo date,
  prioridade int,
  status status_meta_enum not null default 'ATIVA',
  created_at timestamptz not null default now()
);

create table compromisso_financeiro (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  descricao text not null,
  valor_parcela numeric(14,2) not null,
  recorrencia recorrencia_enum not null default 'MENSAL',
  data_inicio date not null,
  data_fim date,
  status text not null default 'ATIVO'
);

create table sonho (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  titulo text not null,
  valor_alvo numeric(14,2),
  data_alvo date,
  categoria_sonho text,
  observacoes text
);

-- Patrimônio / investimentos (fase 2)
create table tipo_investimento (
  id serial primary key,
  nome text not null
);
create unique index on tipo_investimento(nome);

create table ativo (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  tipo_investimento_id int references tipo_investimento(id) on delete set null,
  nome_ativo text not null,
  instituicao text,
  risco text
);

create table mov_investimento (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  ativo_id uuid not null references ativo(id) on delete cascade,
  data date not null,
  tipo text not null, -- APORTE, RESGATE, JUROS, DIVIDENDO
  valor numeric(14,2) not null,
  quantidade numeric(20,8),
  taxa numeric(10,6)
);

create table snapshot_patrimonio (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  data_ref date not null,
  total_ativos numeric(14,2) not null default 0,
  total_passivos numeric(14,2) not null default 0,
  patrimonio_liquido numeric(14,2) not null default 0,
  breakdown jsonb
);
create index on snapshot_patrimonio(usuario_id, data_ref);

create table balanco_item (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  tipo tipo_balanco_enum not null,
  nome text not null,
  valor numeric(14,2) not null,
  data_ref date not null
);

-- Assinaturas / export / ACL WhatsApp
create table subscription (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  provider text not null, -- stripe | mp
  plano text not null,    -- starter | pro
  status sub_status_enum not null default 'PENDENTE',
  since date,
  until date,
  created_at timestamptz not null default now()
);
create index on subscription(usuario_id, status);

create table export_job (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuario(id) on delete cascade,
  formato text not null, -- csv | xlsx | sheets
  periodo text not null, -- ex: 2025-08
  status text not null default 'PENDENTE',
  url_arquivo text,
  created_at timestamptz not null default now()
);

create table whatsapp_acl (
  usuario_id uuid primary key references usuario(id) on delete cascade,
  ativo boolean not null default true,
  limite_msg_dia int not null default 300
);
