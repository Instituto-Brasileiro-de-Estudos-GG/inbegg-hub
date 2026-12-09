-- =====================================================================
-- InBEGG Hub · migração inicial
-- Supabase (Postgres 15+). Toda tabela em public tem RLS ligado.
-- Papéis: visitante (anon) < membro < pesquisador < editor < admin.
-- Admin e editor precisam de sessão com 2FA (aal2) para ações sensíveis.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tipos
-- ---------------------------------------------------------------------
create type public.app_role as enum ('membro', 'pesquisador', 'editor', 'admin');
create type public.member_type as enum ('estudio', 'fundo', 'governo', 'pesquisa', 'outro');
create type public.profile_visibility as enum ('privado', 'membros');
create type public.researcher_status as enum ('nenhum', 'pendente', 'aprovado', 'recusado');

create type public.consent_purpose as enum (
  'termos', 'privacidade', 'maioridade', 'perfil_visivel',
  'cooperativa', 'newsletter', 'medicao_audiencia'
);

create type public.privacy_request_type as enum ( -- LGPD art. 18
  'confirmacao', 'acesso', 'correcao', 'anonimizacao', 'portabilidade',
  'eliminacao', 'info_compartilhamento', 'revogacao'
);
create type public.privacy_request_status as enum ('aberto', 'em_andamento', 'concluido', 'recusado');

create type public.content_kind as enum ('materia', 'radar', 'biblioteca');
create type public.content_status as enum ('rascunho', 'revisao', 'agendado', 'publicado', 'arquivado');

create type public.event_kind as enum ('simposio', 'sala');
create type public.event_status as enum ('rascunho', 'publicado', 'cancelado', 'encerrado');

create type public.source_method as enum ('API', 'CSV', 'MANUAL', 'COOPERATIVA');
create type public.license_status as enum ('ok', 'a_confirmar', 'bloqueada');
create type public.import_status as enum ('staging', 'em_revisao', 'publicado', 'rejeitado');
create type public.row_decision as enum ('pendente', 'aprovada', 'rejeitada');

create type public.report_target as enum ('topico', 'post', 'perfil');
create type public.report_status as enum ('aberta', 'em_analise', 'resolvida');
create type public.report_decision as enum ('ocultar', 'manter', 'suspender');

create type public.connection_status as enum ('pendente', 'aceita', 'recusada');

-- ---------------------------------------------------------------------
-- 2. Perfis e papéis
-- ---------------------------------------------------------------------
create table public.profiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  display_name       text not null check (char_length(display_name) between 2 and 80),
  organization       text check (char_length(organization) <= 120),
  member_type        public.member_type,
  bio                text check (char_length(bio) <= 600),
  orcid              text check (orcid ~ '^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$'),
  lattes_url         text check (lattes_url ~ '^https?://lattes\.cnpq\.br/'),
  visibility         public.profile_visibility not null default 'privado',
  researcher_status  public.researcher_status not null default 'nenhum',
  suspended_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
comment on table public.profiles is 'Dados mínimos do membro. Sem CPF, sem data de nascimento, sem telefone (minimização, LGPD art. 6º III).';

-- Papéis ficam fora de profiles para que ninguém altere o próprio papel.
create table public.user_roles (
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        public.app_role not null,
  granted_by  uuid references auth.users (id) on delete set null,
  granted_at  timestamptz not null default now(),
  primary key (user_id, role)
);

-- Nível do usuário logado (0 = visitante/anon).
create or replace function public.role_rank()
returns int
language sql stable security definer set search_path = ''
as $$
  select coalesce(max(case r.role
      when 'membro' then 1 when 'pesquisador' then 2
      when 'editor' then 3 when 'admin' then 4 end), 0)
  from public.user_roles r
  join public.profiles p on p.id = r.user_id
  where r.user_id = auth.uid() and p.suspended_at is null;
$$;

-- Sessão com segundo fator (Supabase MFA).
create or replace function public.mfa_ok()
returns boolean
language sql stable
as $$ select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'; $$;

create or replace function public.is_member()      returns boolean language sql stable as $$ select public.role_rank() >= 1 $$;
create or replace function public.is_researcher()  returns boolean language sql stable as $$ select public.role_rank() >= 2 $$;
create or replace function public.is_editor()      returns boolean language sql stable as $$ select public.role_rank() >= 3 and public.mfa_ok() $$;
create or replace function public.is_admin()       returns boolean language sql stable as $$ select public.role_rank() >= 4 and public.mfa_ok() $$;

-- Novo usuário: cria perfil e papel 'membro'. Nome vem do provedor (Google/LinkedIn) ou do formulário.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''),
                           nullif(new.raw_user_meta_data ->> 'name', ''),
                           split_part(new.email, '@', 1)));
  insert into public.user_roles (user_id, role) values (new.id, 'membro');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end; $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- O próprio usuário não pode mexer em campos de moderação/verificação.
create or replace function public.guard_profile_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    if new.suspended_at is distinct from old.suspended_at then
      raise exception 'suspended_at só pode ser alterado por admin';
    end if;
    if new.researcher_status is distinct from old.researcher_status
       and not (old.researcher_status in ('nenhum', 'recusado') and new.researcher_status = 'pendente') then
      raise exception 'researcher_status: membro só pode pedir verificação (pendente)';
    end if;
  end if;
  return new;
end; $$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_fields();

-- ---------------------------------------------------------------------
-- 3. LGPD: consentimentos, pedidos dos titulares, incidentes, acessos
-- ---------------------------------------------------------------------
-- Histórico imutável: cada marcação ou revogação é uma nova linha.
create table public.consents (
  id              bigint generated always as identity primary key,
  user_id         uuid not null references auth.users (id) on delete cascade,
  purpose         public.consent_purpose not null,
  granted         boolean not null,
  policy_version  text not null,             -- ex.: 'privacidade-2026-12'
  source          text not null default 'web', -- 'cadastro', 'central_privacidade', 'banner'
  created_at      timestamptz not null default now()
);
create index consents_user_idx on public.consents (user_id, purpose, created_at desc);

create view public.current_consents
with (security_invoker = true) as
select distinct on (user_id, purpose) user_id, purpose, granted, policy_version, created_at
from public.consents
order by user_id, purpose, created_at desc;

create or replace function public.has_consent(uid uuid, p public.consent_purpose)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.granted from public.consents c
                   where c.user_id = uid and c.purpose = p
                   order by c.created_at desc limit 1), false);
$$;

create table public.privacy_requests (
  id              bigint generated always as identity primary key,
  user_id         uuid references auth.users (id) on delete set null, -- fica como prova após exclusão
  requester_email text not null,
  type            public.privacy_request_type not null,
  details         text check (char_length(details) <= 2000),
  status          public.privacy_request_status not null default 'aberto',
  received_at     timestamptz not null default now(),
  due_at          timestamptz not null default (now() + interval '15 days'), -- art. 19, II
  resolved_at     timestamptz,
  response        text,
  handled_by      uuid references auth.users (id) on delete set null
);

create table public.security_incidents (
  id                    bigint generated always as identity primary key,
  detected_at           timestamptz not null,
  confirmed_at          timestamptz,
  description           text not null,
  data_categories       text[],
  subjects_estimate     int,
  risk_relevant         boolean,          -- se sim: comunicar ANPD e titulares
  anpd_notified_at      timestamptz,      -- Res. CD/ANPD 15/2024: 3 dias úteis
  subjects_notified_at  timestamptz,
  measures              text,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now()
);
comment on table public.security_incidents is 'Registro de incidentes. Guardar por no mínimo 5 anos (Res. CD/ANPD 15/2024, art. 10).';

-- Registros de acesso à aplicação (Marco Civil, art. 15): 6 meses, sob sigilo.
create table public.access_logs (
  id        bigint generated always as identity primary key,
  user_id   uuid references auth.users (id) on delete set null,
  ip        inet not null,
  at        timestamptz not null default now()
);
create index access_logs_at_idx on public.access_logs (at);

-- ---------------------------------------------------------------------
-- 4. Auditoria (somente inserção)
-- ---------------------------------------------------------------------
create table public.audit_log (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  actor_id     uuid references auth.users (id) on delete set null,
  action       text not null,         -- 'publicou_materia', 'mudou_papel', ...
  target_type  text not null,
  target_id    text,
  details      jsonb not null default '{}'
);

create or replace function public.block_audit_changes()
returns trigger language plpgsql as $$
begin raise exception 'audit_log é somente inserção'; end; $$;

create trigger audit_no_update before update or delete on public.audit_log
  for each row execute function public.block_audit_changes();

create or replace function public.log_action(p_action text, p_target_type text, p_target_id text, p_details jsonb default '{}')
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), p_action, p_target_type, p_target_id, coalesce(p_details, '{}'));
$$;

-- Trocar papel: só admin, sempre auditado.
create or replace function public.set_role(p_user uuid, p_role public.app_role, p_grant boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'apenas admin'; end if;
  if p_grant then
    insert into public.user_roles (user_id, role, granted_by) values (p_user, p_role, auth.uid())
    on conflict do nothing;
    if p_role = 'pesquisador' then
      update public.profiles set researcher_status = 'aprovado' where id = p_user;
    end if;
  else
    delete from public.user_roles where user_id = p_user and role = p_role;
  end if;
  perform public.log_action(case when p_grant then 'concedeu_papel' else 'removeu_papel' end,
                            'usuario', p_user::text, jsonb_build_object('papel', p_role));
end; $$;

-- ---------------------------------------------------------------------
-- 5. Conteúdo editorial (Matérias, Radar, Biblioteca)
-- ---------------------------------------------------------------------
create table public.articles (
  id             uuid primary key default gen_random_uuid(),
  kind           public.content_kind not null,
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title          text not null,
  summary        text,
  body           jsonb not null default '{}',   -- blocos do editor
  lang           text not null default 'pt-BR',
  status         public.content_status not null default 'rascunho',
  cover_url      text,
  cover_alt      text,
  file_url       text,                -- biblioteca: PDF
  file_tagged    boolean,             -- biblioteca: PDF acessível (tags)
  meta           jsonb not null default '{}', -- radar: norma, país, data da norma
  a11y_checked   boolean not null default false,
  author_id      uuid references auth.users (id) on delete set null,
  scheduled_for  timestamptz,
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint publish_requires_a11y check (
    status not in ('publicado', 'agendado')
    or (a11y_checked and (cover_url is null or coalesce(trim(cover_alt), '') <> ''))
  ),
  constraint schedule_needs_date check (status <> 'agendado' or scheduled_for is not null)
);
create index articles_public_idx on public.articles (kind, status, published_at desc);
create trigger articles_touch before update on public.articles
  for each row execute function public.touch_updated_at();

create table public.article_versions (
  id          bigint generated always as identity primary key,
  article_id  uuid not null references public.articles (id) on delete cascade,
  version     int not null,
  title       text not null,
  body        jsonb not null,
  edited_by   uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  unique (article_id, version)
);

create or replace function public.set_published_at()
returns trigger language plpgsql as $$
begin
  if new.status = 'publicado' and (tg_op = 'INSERT' or old.status is distinct from 'publicado') then
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end; $$;

create trigger articles_published_at before insert or update on public.articles
  for each row execute function public.set_published_at();

-- Versão gravada a cada mudança de título ou corpo (tela "Editor de matéria" · aba Versões).
create or replace function public.snapshot_article()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.body is distinct from old.body or new.title is distinct from old.title then
    insert into public.article_versions (article_id, version, title, body, edited_by)
    values (new.id,
            coalesce((select max(version) from public.article_versions where article_id = new.id), 0) + 1,
            new.title, new.body, auth.uid());
  end if;
  return null;
end; $$;

create trigger articles_snapshot after insert or update on public.articles
  for each row execute function public.snapshot_article();

-- ---------------------------------------------------------------------
-- 6. Agenda (Simpósios e salas)
-- ---------------------------------------------------------------------
create table public.events (
  id            uuid primary key default gen_random_uuid(),
  kind          public.event_kind not null,
  title         text not null,
  description   text,
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  room_url      text,
  status        public.event_status not null default 'rascunho',
  has_captions  boolean not null default false,
  has_libras    boolean not null default false,
  capacity      int check (capacity > 0),
  created_by    uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now(),
  constraint ends_after_start check (ends_at > starts_at),
  constraint publish_requires_captions check (status <> 'publicado' or has_captions)
);

create table public.event_registrations (
  event_id    uuid not null references public.events (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  -- Pedido de recurso de acessibilidade: pode revelar dado de saúde (dado sensível, art. 11).
  -- Texto livre opcional, visível só ao próprio usuário e a editores; apagar após o evento.
  accessibility_request text check (char_length(accessibility_request) <= 300),
  primary key (event_id, user_id)
);

-- ---------------------------------------------------------------------
-- 7. Comunidade: Conexões e Ágora
-- ---------------------------------------------------------------------
create table public.connections (
  requester_id  uuid not null references auth.users (id) on delete cascade,
  addressee_id  uuid not null references auth.users (id) on delete cascade,
  status        public.connection_status not null default 'pendente',
  created_at    timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);


-- Reuniões entre membros (Conexões · Hub Multipolar). O formato é decidido pelas duas partes.
create type public.meeting_format as enum ('online', 'presencial', 'a_combinar');
create type public.meeting_status as enum ('proposta', 'contraproposta', 'confirmada', 'recusada', 'cancelada');

create table public.meetings (
  id             uuid primary key default gen_random_uuid(),
  requester_id   uuid not null references auth.users (id) on delete cascade,
  addressee_id   uuid not null references auth.users (id) on delete cascade,
  starts_at      timestamptz not null,
  duration_min   int not null default 30 check (duration_min between 15 and 180),
  format         public.meeting_format not null default 'a_combinar',
  location       text check (char_length(location) <= 200),   -- só para presencial, combinado entre as partes
  room_url       text,                                        -- só para online, gerado na confirmação
  agenda         text check (char_length(agenda) <= 1000),
  status         public.meeting_status not null default 'proposta',
  awaiting_id    uuid not null references auth.users (id) on delete cascade, -- quem precisa responder
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (requester_id <> addressee_id),
  check (awaiting_id in (requester_id, addressee_id)),
  constraint confirmed_needs_format check (status <> 'confirmada' or format <> 'a_combinar')
);

-- Só quem está aguardando pode confirmar; toda mudança de data/formato passa a vez para a outra parte.
create or replace function public.guard_meeting()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.requester_id is distinct from old.requester_id or new.addressee_id is distinct from old.addressee_id then
    raise exception 'participantes não mudam';
  end if;
  if new.status = 'confirmada' and old.awaiting_id <> auth.uid() then
    raise exception 'só quem recebeu a proposta pode confirmar';
  end if;
  if (new.starts_at, new.format, coalesce(new.location, '')) is distinct from (old.starts_at, old.format, coalesce(old.location, ''))
     and new.status not in ('cancelada', 'recusada') then
    if old.awaiting_id <> auth.uid() then raise exception 'aguarde a resposta da outra parte'; end if;
    new.status := 'contraproposta';
    new.awaiting_id := case when auth.uid() = old.requester_id then old.addressee_id else old.requester_id end;
  end if;
  new.updated_at := now();
  return new;
end; $$;

create trigger meetings_guard before update on public.meetings
  for each row execute function public.guard_meeting();

create table public.topics (
  id          uuid primary key default gen_random_uuid(),
  author_id   uuid references auth.users (id) on delete set null,
  title       text not null check (char_length(title) between 5 and 160),
  body        text not null check (char_length(body) <= 8000),
  hidden_at   timestamptz,
  created_at  timestamptz not null default now()
);

create table public.posts (
  id          uuid primary key default gen_random_uuid(),
  topic_id    uuid not null references public.topics (id) on delete cascade,
  author_id   uuid references auth.users (id) on delete set null,
  body        text not null check (char_length(body) <= 4000),
  hidden_at   timestamptz,
  created_at  timestamptz not null default now()
);

create table public.moderation_reports (
  id            bigint generated always as identity primary key,
  target_type   public.report_target not null,
  target_id     uuid not null,
  reporter_id   uuid references auth.users (id) on delete set null,
  reason        text not null check (char_length(reason) <= 1000),
  status        public.report_status not null default 'aberta',
  decision      public.report_decision,
  decided_by    uuid references auth.users (id) on delete set null,
  decided_at    timestamptz,
  appeal_until  timestamptz,                -- autor pode contestar em 7 dias
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 8. Observatório
-- ---------------------------------------------------------------------
create table public.data_sources (
  id              uuid primary key default gen_random_uuid(),
  name            text not null unique,
  method          public.source_method not null,
  base_url        text,
  license         text not null,               -- ex.: 'CC BY 4.0', 'Dados abertos BCB'
  license_status  public.license_status not null default 'a_confirmar',
  citation        text not null,               -- como citar no site
  frequency       text not null,               -- 'diária', 'mensal'...
  active          boolean not null default true,
  notes           text,
  created_at      timestamptz not null default now()
);

create table public.series (
  id            uuid primary key default gen_random_uuid(),
  source_id     uuid not null references public.data_sources (id) on delete restrict,
  code          text not null unique,          -- ex.: 'wb.gdp.usd.CHN'
  name          text not null,
  unit          text not null,                 -- 'US$ correntes', '%', 'pessoas'
  country_iso3  char(3),
  frequency     text not null,
  description   text,
  illustrative  boolean not null default false -- true = dado de demonstração; UI mostra selo
);

create table public.imports (
  id           uuid primary key default gen_random_uuid(),
  source_id    uuid not null references public.data_sources (id) on delete restrict,
  status       public.import_status not null default 'staging',
  file_path    text,                           -- Storage: bucket 'imports' (privado)
  row_count    int not null default 0,
  created_by   uuid references auth.users (id) on delete set null,
  reviewed_by  uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  published_at timestamptz
);

create table public.import_rows (
  id           bigint generated always as identity primary key,
  import_id    uuid not null references public.imports (id) on delete cascade,
  series_code  text not null,
  period       date not null,
  value        numeric,
  raw          jsonb not null,                 -- linha original, sem colunas descartadas (ex.: CNPJ)
  validation   text,                           -- null = ok; senão, motivo
  decision     public.row_decision not null default 'pendente'
);

create table public.series_points (
  series_id     uuid not null references public.series (id) on delete cascade,
  period        date not null,
  value         numeric not null,
  import_id     uuid references public.imports (id) on delete set null,
  collected_at  timestamptz not null default now(),
  primary key (series_id, period)
);

-- Publica as linhas aprovadas de uma importação revisada.
create or replace function public.publish_import(p_import uuid)
returns int language plpgsql security definer set search_path = '' as $$
declare n int; lic public.license_status;
begin
  if not public.is_editor() then raise exception 'apenas editor ou admin'; end if;
  select s.license_status into lic from public.imports i join public.data_sources s on s.id = i.source_id where i.id = p_import;
  if lic is distinct from 'ok' then raise exception 'licença da fonte não confirmada'; end if;
  if exists (select 1 from public.import_rows where import_id = p_import and decision = 'pendente') then
    raise exception 'há linhas pendentes de revisão';
  end if;
  insert into public.series_points (series_id, period, value, import_id)
  select s.id, r.period, r.value, p_import
  from public.import_rows r join public.series s on s.code = r.series_code
  where r.import_id = p_import and r.decision = 'aprovada' and r.value is not null
  on conflict (series_id, period) do update set value = excluded.value, import_id = excluded.import_id, collected_at = now();
  get diagnostics n = row_count;
  update public.imports set status = 'publicado', reviewed_by = auth.uid(), published_at = now() where id = p_import;
  perform public.log_action('publicou_importacao', 'importacao', p_import::text, jsonb_build_object('linhas', n));
  return n;
end; $$;

-- Cooperativa de Dados: membros enviam; o público só vê agregados com 5+ participantes.
create table public.coop_submissions (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  period      date not null,
  metric      text not null,      -- 'receita_anual_brl', 'equipe_fte', ...
  segment     text not null,      -- 'mobile', 'pc_console', ...
  value       numeric not null,
  created_at  timestamptz not null default now(),
  unique (user_id, period, metric, segment)
);

-- A view roda com os privilégios do dono (ignora RLS de propósito) e só expõe agregados.
create view public.coop_aggregates as
select period, metric, segment,
       count(distinct user_id)                                   as participants,
       percentile_cont(0.5) within group (order by value)        as median,
       percentile_cont(0.25) within group (order by value)       as p25,
       percentile_cont(0.75) within group (order by value)       as p75
from public.coop_submissions
group by period, metric, segment
having count(distinct user_id) >= 5;

-- ---------------------------------------------------------------------
-- 8b. Contato (página /contato)
-- ---------------------------------------------------------------------
create type public.contact_subject as enum ('pesquisa_parcerias', 'imprensa', 'cooperativa', 'pesquisador', 'privacidade', 'outro');

create table public.contact_messages (
  id            bigint generated always as identity primary key,
  name          text not null check (char_length(name) between 2 and 120),
  email         text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  organization  text check (char_length(organization) <= 160),
  subject       public.contact_subject not null,
  message       text not null check (char_length(message) between 10 and 2000),
  protocol      text not null unique default ('C-' || to_char(now(), 'YYYY') || '-' || lpad((floor(random() * 100000))::int::text, 5, '0')),
  status        text not null default 'novo' check (status in ('novo', 'respondido', 'arquivado')),
  handled_by    uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now()
);
comment on table public.contact_messages is 'Base legal: procedimentos a pedido do titular / legítimo interesse. Apagar em 12 meses (run_retention).';

-- ---------------------------------------------------------------------
-- 9. RLS
-- ---------------------------------------------------------------------
alter table public.profiles            enable row level security;
alter table public.user_roles          enable row level security;
alter table public.consents            enable row level security;
alter table public.privacy_requests    enable row level security;
alter table public.security_incidents  enable row level security;
alter table public.access_logs         enable row level security;
alter table public.audit_log           enable row level security;
alter table public.articles            enable row level security;
alter table public.article_versions    enable row level security;
alter table public.events              enable row level security;
alter table public.event_registrations enable row level security;
alter table public.connections         enable row level security;
alter table public.topics              enable row level security;
alter table public.posts               enable row level security;
alter table public.moderation_reports  enable row level security;
alter table public.data_sources        enable row level security;
alter table public.series              enable row level security;
alter table public.imports             enable row level security;
alter table public.import_rows         enable row level security;
alter table public.series_points       enable row level security;
alter table public.coop_submissions    enable row level security;
alter table public.contact_messages    enable row level security;
alter table public.meetings            enable row level security;

-- profiles
create policy profiles_self_read    on public.profiles for select to authenticated using (id = auth.uid());
create policy profiles_members_read on public.profiles for select to authenticated
  using (visibility = 'membros' and suspended_at is null and public.is_member());
create policy profiles_editor_read  on public.profiles for select to authenticated using (public.is_editor());
create policy profiles_self_update  on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_update on public.profiles for update to authenticated using (public.is_admin());

-- user_roles: leitura própria; escrita só via set_role()
create policy roles_self_read  on public.user_roles for select to authenticated using (user_id = auth.uid());
create policy roles_admin_read on public.user_roles for select to authenticated using (public.is_admin());

-- consents: o titular lê e acrescenta os seus; ninguém edita
create policy consents_self_read   on public.consents for select to authenticated using (user_id = auth.uid());
create policy consents_self_insert on public.consents for insert to authenticated with check (user_id = auth.uid());
create policy consents_admin_read  on public.consents for select to authenticated using (public.is_admin());

-- privacy_requests
create policy pr_self_read    on public.privacy_requests for select to authenticated using (user_id = auth.uid());
create policy pr_self_insert  on public.privacy_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'aberto');
create policy pr_admin_all    on public.privacy_requests for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- incidentes, logs de acesso, auditoria: só admin lê
create policy inc_admin_all   on public.security_incidents for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy logs_admin_read on public.access_logs for select to authenticated using (public.is_admin());
create policy audit_admin_read on public.audit_log for select to authenticated using (public.is_admin());

-- articles
create policy articles_public_read on public.articles for select to anon, authenticated
  using (status = 'publicado' and published_at <= now());
create policy articles_editor_all  on public.articles for all to authenticated
  using (public.is_editor()) with check (public.is_editor());
create policy versions_editor_read on public.article_versions for select to authenticated using (public.is_editor());

-- events
create policy events_public_read on public.events for select to anon, authenticated
  using (status in ('publicado', 'encerrado'));
create policy events_editor_all  on public.events for all to authenticated
  using (public.is_editor()) with check (public.is_editor());
create policy reg_self_read   on public.event_registrations for select to authenticated using (user_id = auth.uid());
create policy reg_self_insert on public.event_registrations for insert to authenticated
  with check (user_id = auth.uid() and public.is_member()
              and exists (select 1 from public.events e where e.id = event_id and e.status = 'publicado'));
create policy reg_self_delete on public.event_registrations for delete to authenticated using (user_id = auth.uid());
create policy reg_editor_read on public.event_registrations for select to authenticated using (public.is_editor());

-- connections
create policy conn_party_read on public.connections for select to authenticated
  using (auth.uid() in (requester_id, addressee_id));
create policy conn_request on public.connections for insert to authenticated
  with check (requester_id = auth.uid() and status = 'pendente' and public.is_member()
              and exists (select 1 from public.profiles p where p.id = addressee_id and p.visibility = 'membros'));
create policy conn_answer on public.connections for update to authenticated
  using (addressee_id = auth.uid()) with check (addressee_id = auth.uid());
create policy conn_delete on public.connections for delete to authenticated
  using (auth.uid() in (requester_id, addressee_id));

-- reuniões: só os dois participantes; só entre conexões aceitas
create policy meet_party_read on public.meetings for select to authenticated
  using (auth.uid() in (requester_id, addressee_id));
create policy meet_propose on public.meetings for insert to authenticated
  with check (requester_id = auth.uid() and awaiting_id = addressee_id and status = 'proposta' and public.is_member()
              and exists (select 1 from public.connections c where c.status = 'aceita'
                          and ((c.requester_id = auth.uid() and c.addressee_id = meetings.addressee_id)
                            or (c.addressee_id = auth.uid() and c.requester_id = meetings.addressee_id))));
create policy meet_party_update on public.meetings for update to authenticated
  using (auth.uid() in (requester_id, addressee_id)) with check (auth.uid() in (requester_id, addressee_id));

-- Ágora: membros leem; pesquisador+ cria tópico; membro responde
create policy topics_member_read on public.topics for select to authenticated
  using (public.is_member() and (hidden_at is null or public.is_editor() or author_id = auth.uid()));
create policy topics_create on public.topics for insert to authenticated
  with check (author_id = auth.uid() and public.is_researcher() and hidden_at is null);
create policy topics_editor_update on public.topics for update to authenticated using (public.is_editor());
create policy posts_member_read on public.posts for select to authenticated
  using (public.is_member() and (hidden_at is null or public.is_editor() or author_id = auth.uid()));
create policy posts_create on public.posts for insert to authenticated
  with check (author_id = auth.uid() and public.is_member() and hidden_at is null);
create policy posts_editor_update on public.posts for update to authenticated using (public.is_editor());

-- moderação
create policy reports_create on public.moderation_reports for insert to authenticated
  with check (reporter_id = auth.uid() and public.is_member() and status = 'aberta' and decision is null);
create policy reports_self_read on public.moderation_reports for select to authenticated using (reporter_id = auth.uid());
create policy reports_editor_all on public.moderation_reports for all to authenticated
  using (public.is_editor()) with check (public.is_editor());

-- observatório: público lê o que está publicado; editor gere
create policy sources_public_read on public.data_sources for select to anon, authenticated using (active);
create policy sources_editor_read on public.data_sources for select to authenticated using (public.is_editor());
create policy sources_editor_update on public.data_sources for update to authenticated using (public.is_editor());
create policy sources_admin_insert on public.data_sources for insert to authenticated with check (public.is_admin());
create policy sources_admin_delete on public.data_sources for delete to authenticated using (public.is_admin());
create policy series_public_read on public.series for select to anon, authenticated using (true);
create policy series_editor_all  on public.series for all to authenticated using (public.is_editor()) with check (public.is_editor());
create policy points_public_read on public.series_points for select to anon, authenticated using (true);
create policy imports_editor_all on public.imports for all to authenticated using (public.is_editor()) with check (public.is_editor());
create policy rows_editor_all    on public.import_rows for all to authenticated using (public.is_editor()) with check (public.is_editor());

-- cooperativa: cada membro só vê e edita o que enviou (com consentimento ativo)
create policy coop_self_read   on public.coop_submissions for select to authenticated using (user_id = auth.uid());
create policy coop_self_insert on public.coop_submissions for insert to authenticated
  with check (user_id = auth.uid() and public.is_member() and public.has_consent(auth.uid(), 'cooperativa'));
create policy coop_self_delete on public.coop_submissions for delete to authenticated using (user_id = auth.uid());

-- contato: qualquer pessoa envia (rate limit na server action); só editor lê
create policy contact_insert on public.contact_messages for insert to anon, authenticated
  with check (status = 'novo' and handled_by is null);
create policy contact_editor_all on public.contact_messages for all to authenticated
  using (public.is_editor()) with check (public.is_editor());

-- ---------------------------------------------------------------------
-- 10. Grants
-- ---------------------------------------------------------------------
revoke all on public.coop_aggregates from anon, authenticated;
grant select on public.coop_aggregates to anon, authenticated;
grant select on public.current_consents to authenticated;
revoke execute on function public.set_role(uuid, public.app_role, boolean) from anon;
revoke execute on function public.publish_import(uuid) from anon;
revoke execute on function public.log_action(text, text, text, jsonb) from anon;

-- ---------------------------------------------------------------------
-- 11. Retenção (rodar diariamente com pg_cron: select public.run_retention();)
-- ---------------------------------------------------------------------
create or replace function public.run_retention()
returns void language sql security definer set search_path = '' as $$
  delete from public.access_logs where at < now() - interval '6 months';
  delete from public.contact_messages where created_at < now() - interval '12 months';
  update public.event_registrations r set accessibility_request = null
   from public.events e where e.id = r.event_id and e.ends_at < now() - interval '30 days'
   and r.accessibility_request is not null;
$$;
revoke execute on function public.run_retention() from anon, authenticated;
