# Testes do banco

Simulam o mínimo do Supabase (roles anon/authenticated, auth.users, auth.uid(), auth.jwt()) para rodar a migração em Postgres puro.

```bash
createdb inbegg_test
psql -d inbegg_test -f 00_supabase_stub.sql -f ../migrations/20261207000000_init.sql
psql -d inbegg_test -f 01_rls_tests.sql   # deve terminar com "TODOS OS TESTES PASSARAM"
```

Não rode 00_supabase_stub.sql no Supabase real.
