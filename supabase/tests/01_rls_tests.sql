\set ON_ERROR_STOP on
create schema t;
create function t.ok(cond boolean, msg text) returns void language plpgsql as $$
begin if not cond then raise exception 'FALHOU: %', msg; end if; raise notice 'ok  %', msg; end $$;
create function t.fails(q text, msg text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then raise notice 'ok  % (erro esperado: %)', msg, sqlerrm; return; end;
  raise exception 'FALHOU: % (deveria dar erro)', msg;
end $$;
grant usage on schema t to anon, authenticated; grant execute on all functions in schema t to anon, authenticated;

-- usuários
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a','admin@x.org','{"full_name":"Admin"}'),
 ('00000000-0000-0000-0000-00000000000e','editor@x.org','{"name":"Editora"}'),
 ('00000000-0000-0000-0000-00000000000f','pesq@x.org','{}'),
 ('00000000-0000-0000-0000-000000000001','m1@x.org','{}'),
 ('00000000-0000-0000-0000-000000000002','m2@x.org','{}'),
 ('00000000-0000-0000-0000-000000000003','m3@x.org','{}'),
 ('00000000-0000-0000-0000-000000000004','m4@x.org','{}'),
 ('00000000-0000-0000-0000-000000000005','m5@x.org','{}');
select t.ok((select count(*) from public.profiles) = 8, 'trigger cria perfil para cada usuário');
select t.ok((select count(*) from public.user_roles where role='membro') = 8, 'todo novo usuário vira membro');
select t.ok((select display_name from public.profiles where id='00000000-0000-0000-0000-00000000000e')='Editora', 'nome vem do provedor');
insert into public.user_roles(user_id, role) values ('00000000-0000-0000-0000-00000000000a','admin'),('00000000-0000-0000-0000-00000000000e','editor'),('00000000-0000-0000-0000-00000000000f','pesquisador');

-- ===== membro comum
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000001","aal":"aal1"}',false);
select t.fails($$insert into public.user_roles(user_id,role) values (auth.uid(),'admin')$$, 'membro não se promove');
select t.fails($$update public.profiles set suspended_at=null, researcher_status='aprovado' where id=auth.uid()$$, 'membro não se aprova como pesquisador');
update public.profiles set display_name='Membro Um', researcher_status='pendente' where id=auth.uid();
select t.ok((select researcher_status from public.profiles where id=auth.uid())='pendente', 'membro pode pedir verificação');
select t.ok((select count(*) from public.profiles)=1, 'membro só vê o próprio perfil quando os outros são privados');
select t.fails($$insert into public.topics(author_id,title,body) values (auth.uid(),'Tópico teste','x')$$, 'membro não cria tópico na Ágora');
select t.fails($$insert into public.articles(kind,slug,title) values ('materia','x','X')$$, 'membro não cria matéria');
select t.fails($$select public.set_role('00000000-0000-0000-0000-000000000002','admin',true)$$, 'membro não troca papéis');
insert into public.consents(user_id,purpose,granted,policy_version) values (auth.uid(),'termos',true,'v1');
select t.fails($$insert into public.consents(user_id,purpose,granted,policy_version) values ('00000000-0000-0000-0000-000000000002','termos',true,'v1')$$, 'ninguém grava consentimento de outro');
-- consentimento é histórico: sem policy de update, o update não afeta nenhuma linha
update public.consents set granted=false; select t.ok((select bool_and(granted) from public.consents), 'update em consents não afeta nada');
insert into public.privacy_requests(user_id, requester_email, type) values (auth.uid(),'m1@x.org','acesso');
select t.ok((select due_at - received_at from public.privacy_requests limit 1) = interval '15 days', 'prazo de 15 dias (art. 19)');
select t.ok((select count(*) from public.audit_log)=0, 'membro não lê auditoria');

-- ===== editor sem 2FA
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e","aal":"aal1"}',false);
select t.fails($$insert into public.articles(kind,slug,title) values ('materia','sem-2fa','X')$$, 'editor sem 2FA é bloqueado');

-- ===== editor com 2FA
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e","aal":"aal2"}',false);
insert into public.articles(id,kind,slug,title,cover_url) values ('10000000-0000-0000-0000-000000000001','materia','radar-eca-digital','ECA Digital','https://x/capa.jpg');
select t.fails($$update public.articles set status='publicado' where slug='radar-eca-digital'$$, 'não publica sem checklist a11y');
select t.fails($$update public.articles set status='publicado', a11y_checked=true where slug='radar-eca-digital'$$, 'não publica imagem sem alt text');
update public.articles set status='publicado', a11y_checked=true, cover_alt='Plenário do Congresso', body='{"b":[1]}' where slug='radar-eca-digital';
select t.ok((select published_at is not null from public.articles where slug='radar-eca-digital'), 'published_at preenchido ao publicar');
select t.ok((select count(*) from public.article_versions)=2, 'versões gravadas (criação + edição do corpo)');
insert into public.articles(kind,slug,title) values ('materia','rascunho-1','Rascunho');
select t.fails($$select public.set_role('00000000-0000-0000-0000-000000000002','admin',true)$$, 'editor não troca papéis');
select t.fails($$insert into public.events(kind,title,starts_at,ends_at,status) values ('sala','Sala sem legenda',now(),now()+interval '1h','publicado')$$, 'sala não publica sem legenda');

-- ===== visitante
reset role; set role anon;
select set_config('request.jwt.claims','',false);
select t.ok((select count(*) from public.articles)=1, 'visitante vê só a matéria publicada');
select t.ok((select count(*) from public.profiles)=0, 'visitante não vê perfis');
select t.fails($$insert into public.privacy_requests(requester_email,type) values ('a@b.c','acesso')$$, 'visitante não abre pedido sem login (usar formulário/e-mail)');

-- ===== observatório
reset role;
insert into public.data_sources(id,name,method,license,license_status,citation,frequency) values
 ('20000000-0000-0000-0000-000000000001','Abragames','CSV','a confirmar','a_confirmar','Abragames','anual'),
 ('20000000-0000-0000-0000-000000000002','Banco Mundial','API','CC BY 4.0','ok','World Bank, WDI','trimestral');
insert into public.series(id,source_id,code,name,unit,country_iso3,frequency) values
 ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','wb.gdp.usd.BRA','PIB Brasil','US$ correntes','BRA','anual');
insert into public.imports(id,source_id,status) values ('40000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','em_revisao'),('40000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000002','em_revisao');
insert into public.import_rows(import_id,series_code,period,value,raw,decision) values
 ('40000000-0000-0000-0000-000000000002','wb.gdp.usd.BRA','2024-01-01',1,'{}','aprovada'),
 ('40000000-0000-0000-0000-000000000002','wb.gdp.usd.BRA','2023-01-01',2,'{}','pendente');
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e","aal":"aal2"}',false);
select t.fails($$select public.publish_import('40000000-0000-0000-0000-000000000001')$$, 'não publica fonte com licença a confirmar');
select t.fails($$select public.publish_import('40000000-0000-0000-0000-000000000002')$$, 'não publica com linha pendente');
update public.import_rows set decision='rejeitada' where decision='pendente';
select t.ok(public.publish_import('40000000-0000-0000-0000-000000000002')=1, 'publica só as linhas aprovadas');
select t.fails($$insert into public.data_sources(name,method,license,citation,frequency) values ('Nova','API','x','x','x')$$, 'editor não cria fonte (só admin)');

-- ===== cooperativa: agregado só com 5+
reset role;
insert into public.consents(user_id,purpose,granted,policy_version)
 select id,'cooperativa',true,'v1' from auth.users where email like 'm%';
set role authenticated;
do $$ declare u text; i int := 0; begin
 foreach u in array array['1','2','3','4'] loop
  perform set_config('request.jwt.claims', format('{"sub":"00000000-0000-0000-0000-00000000000%s"}', u), false);
  insert into public.coop_submissions(user_id,period,metric,segment,value) values (auth.uid(),'2026-01-01','equipe_fte','mobile', 10 + u::int);
 end loop; end $$;
select t.ok((select count(*) from public.coop_aggregates)=0, 'com 4 participantes nada é publicado');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000001"}',false);
select t.ok((select count(*) from public.coop_submissions)=1, 'membro só vê o próprio envio');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000005"}',false);
insert into public.coop_submissions(user_id,period,metric,segment,value) values (auth.uid(),'2026-01-01','equipe_fte','mobile',15);
select t.ok((select participants from public.coop_aggregates)=5, 'com 5 participantes o agregado aparece');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000f"}',false);
select t.fails($$insert into public.coop_submissions(user_id,period,metric,segment,value) values (auth.uid(),'2026-01-01','equipe_fte','mobile',1)$$, 'sem consentimento da Cooperativa não envia');
-- pesquisador cria tópico na Ágora
insert into public.topics(author_id,title,body) values (auth.uid(),'Soberania digital','texto');
select t.ok((select count(*) from public.topics)=1, 'pesquisador cria tópico');

-- ===== admin
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a","aal":"aal2"}',false);
select public.set_role('00000000-0000-0000-0000-000000000001','pesquisador',true);
select t.ok((select researcher_status from public.profiles where id='00000000-0000-0000-0000-000000000001')='aprovado', 'admin aprova pesquisador');
select t.ok((select count(*) from public.audit_log where action='concedeu_papel')=1, 'troca de papel vai para a auditoria');
select t.ok((select count(*) from public.privacy_requests)=1, 'admin vê fila de pedidos LGPD');

-- ===== auditoria imutável (nem o dono do banco altera)
reset role;
select t.fails($$update public.audit_log set action='x'$$, 'auditoria não aceita update');
select t.fails($$delete from public.audit_log$$, 'auditoria não aceita delete');

-- ===== exclusão de conta (art. 18, VI)
delete from auth.users where id='00000000-0000-0000-0000-000000000001';
select t.ok((select count(*) from public.profiles where id='00000000-0000-0000-0000-000000000001')=0, 'excluir conta apaga o perfil');
select t.ok((select count(*) from public.privacy_requests where user_id is null)=1, 'pedido LGPD fica como prova, sem vínculo');
select t.ok((select count(*) from public.coop_submissions where user_id='00000000-0000-0000-0000-000000000001')=0, 'envios da Cooperativa saem junto');

-- ===== retenção
insert into public.access_logs(ip,at) values ('10.0.0.1', now()-interval '7 months'),('10.0.0.2', now());
select public.run_retention();
select t.ok((select count(*) from public.access_logs)=1, 'logs de acesso com mais de 6 meses são apagados');
-- ===== reuniões (formato decidido pelas partes)
reset role;
insert into public.connections(requester_id,addressee_id,status) values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000003','aceita');
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000002"}',false);
select t.fails($$insert into public.meetings(requester_id,addressee_id,awaiting_id,starts_at) values (auth.uid(),'00000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000004',now()+interval '7 days')$$, 'sem conexão aceita não propõe reunião');
insert into public.meetings(id,requester_id,addressee_id,awaiting_id,starts_at,format) values ('50000000-0000-0000-0000-000000000001',auth.uid(),'00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000003',now()+interval '7 days','online');
select t.fails($$update public.meetings set status='confirmada'$$, 'quem propôs não confirma a própria proposta');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000003"}',false);
update public.meetings set format='presencial', location='São Paulo';
select t.ok((select status='contraproposta' and awaiting_id='00000000-0000-0000-0000-000000000002' from public.meetings), 'trocar o formato vira contraproposta e passa a vez');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000004"}',false);
select t.ok((select count(*) from public.meetings)=0, 'terceiros não veem a reunião');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000002"}',false);
update public.meetings set status='confirmada';
select t.ok((select status from public.meetings)='confirmada', 'a outra parte aceita e a reunião fica confirmada');
update public.meetings set format='a_combinar', location=null;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000003"}',false);
select t.fails($$update public.meetings set status='confirmada'$$, 'não confirma com formato a combinar');
reset role;

-- ===== contato
set role anon; select set_config('request.jwt.claims','',false);
insert into public.contact_messages(name,email,subject,message) values ('Ana','ana@estudio.com.br','imprensa','Quero dados para uma matéria.');
select t.ok((select count(*) from public.contact_messages)=0, 'visitante envia mas não lê mensagens');
select t.fails($$insert into public.contact_messages(name,email,subject,message) values ('Ana','sem-arroba','outro','mensagem longa o bastante')$$, 'e-mail inválido é recusado');
reset role;
\echo 'TODOS OS TESTES PASSARAM'
