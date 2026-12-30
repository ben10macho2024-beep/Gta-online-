-- Chat do Porto Neon: cole tudo no SQL Editor do Supabase e toque em Run.
create table if not exists public.chat_limite (uid uuid primary key, ultimo timestamptz not null);
alter table public.chat_limite enable row level security;
revoke all on public.chat_limite from anon, authenticated;

-- Só jogadores com login anônimo RECEBEM. Não há política de insert: ninguém transmite direto.
drop policy if exists "porto_chat_receber" on realtime.messages;
create policy "porto_chat_receber" on realtime.messages for select to authenticated
using ((select realtime.topic()) in ('porto:geral','porto:sala2','porto:sala3')
       and realtime.messages.extension = 'broadcast');

-- Único caminho de envio: valida sala, tamanho e intervalo no servidor.
create or replace function public.enviar_chat(sala text, nome text, texto text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := auth.uid();
  t text := btrim(texto);
  n text := left(btrim(coalesce(nome, '')), 12);
  ok uuid;
begin
  if eu is null then raise exception 'sem_login'; end if;
  if sala is null or sala not in ('geral','sala2','sala3') then raise exception 'sala_invalida'; end if;
  if t is null or char_length(t) < 1 or char_length(t) > 120 then raise exception 'tamanho'; end if;
  insert into public.chat_limite as l (uid, ultimo) values (eu, clock_timestamp())
  on conflict (uid) do update set ultimo = excluded.ultimo
    where l.ultimo <= excluded.ultimo - interval '2 seconds'
  returning l.uid into ok;
  if ok is null then raise exception 'muito_rapido'; end if;
  if n = '' then n := 'Jogador'; end if;
  perform realtime.send(jsonb_build_object('n', n, 'u', right(eu::text, 4), 't', t), 'msg', 'porto:' || sala, true);
end $$;
revoke all on function public.enviar_chat(text, text, text) from public, anon;
grant execute on function public.enviar_chat(text, text, text) to authenticated;
