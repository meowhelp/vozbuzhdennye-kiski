-- ============================================================
--  ВОЗБУЖДЁННЫЕ КИСКИ — backend для форума (Supabase / PostgreSQL)
--  Проект: ptnlaqrlfbgyjejkjxwp
--
--  Все таблицы закрыты RLS: сайт общается с базой только через
--  SECURITY DEFINER RPC-функции. Публичный (publishable) ключ
--  безопасно использовать во фронтенде.
-- ============================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Таблицы ----------
create table if not exists public.bk_users (
  id text primary key,
  nick text not null,
  nick_key text not null unique,
  pass_hash text not null,
  role text not null default 'Новобранец',
  bio text not null default '',
  status text not null default '',
  roblox_nick text not null default '',
  avatar text not null default '',
  banner text not null default '',
  admin boolean not null default false,
  banned boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

create table if not exists public.bk_sessions (
  token text primary key default replace(gen_random_uuid()::text, '-', ''),
  user_id text not null references public.bk_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create index if not exists bk_sessions_user_idx on public.bk_sessions(user_id);

create table if not exists public.bk_threads (
  id text primary key,
  category text not null,
  title text not null,
  body text not null,
  author_id text not null references public.bk_users(id) on delete cascade,
  pinned boolean not null default false,
  locked boolean not null default false,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);
create index if not exists bk_threads_activity_idx on public.bk_threads(last_activity_at desc);
create index if not exists bk_threads_author_idx on public.bk_threads(author_id);

create table if not exists public.bk_replies (
  id text primary key,
  thread_id text not null references public.bk_threads(id) on delete cascade,
  author_id text not null references public.bk_users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bk_replies_thread_idx on public.bk_replies(thread_id, created_at);
create index if not exists bk_replies_author_idx on public.bk_replies(author_id);

create table if not exists public.bk_likes (
  thread_id text not null references public.bk_threads(id) on delete cascade,
  user_id text not null references public.bk_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (thread_id, user_id)
);

create table if not exists public.bk_reply_likes (
  reply_id text not null references public.bk_replies(id) on delete cascade,
  user_id text not null references public.bk_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reply_id, user_id)
);

create table if not exists public.bk_cars (
  id text primary key,
  owner_id text not null unique references public.bk_users(id) on delete cascade,
  model text not null default '911 Carrera',
  shade text not null default 'Неоновая роза',
  color text not null default '#ff2e93',
  plate text not null,
  spec text not null default '',
  status text not null default 'В строю',
  created_at timestamptz not null default now()
);
create unique index if not exists bk_cars_plate_uq on public.bk_cars (upper(plate));

-- ---------- Вспомогательные функции ----------
create or replace function public.bk_norm(p text)
returns text
language sql
immutable
as $$
  select lower(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g'));
$$;

create or replace function public.bk_uid(p_prefix text)
returns text
language sql
volatile
as $$
  select p_prefix || '_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
$$;

create or replace function public.bk_public_user(p_user public.bk_users)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id', p_user.id,
    'nick', p_user.nick,
    'role', p_user.role,
    'bio', p_user.bio,
    'status', p_user.status,
    'roblox_nick', p_user.roblox_nick,
    'avatar', p_user.avatar,
    'banner', p_user.banner,
    'admin', p_user.admin,
    'banned', p_user.banned,
    'created_at', p_user.created_at,
    'last_seen', p_user.last_seen
  );
$$;

create or replace function public.bk_session_user(p_token text)
returns public.bk_users
language sql
stable
security definer
set search_path = public, extensions, pg_temp
as $$
  select u.*
  from public.bk_sessions s
  join public.bk_users u on u.id = s.user_id
  where s.token = coalesce(p_token, '') and not u.banned
  limit 1;
$$;

-- ---------- Основные RPC ----------
create or replace function public.bk_bootstrap(p_token text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
begin
  v_user := public.bk_session_user(p_token);

  if v_user.id is not null then
    update public.bk_sessions set last_seen = now() where token = p_token;
    update public.bk_users set last_seen = now() where id = v_user.id;
  end if;

  return jsonb_build_object(
    'session', v_user.id,
    'server_time', now(),
    'users', coalesce((
      select jsonb_object_agg(u.id, public.bk_public_user(u))
      from public.bk_users u
    ), '{}'::jsonb),
    'threads', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id,
        'category', t.category,
        'title', t.title,
        'body', t.body,
        'author_id', t.author_id,
        'pinned', t.pinned,
        'locked', t.locked,
        'views', t.views,
        'created_at', t.created_at,
        'updated_at', t.updated_at,
        'last_activity_at', t.last_activity_at,
        'liked_by', coalesce((select jsonb_agg(l.user_id) from public.bk_likes l where l.thread_id = t.id), '[]'::jsonb),
        'like_count', (select count(*) from public.bk_likes l where l.thread_id = t.id),
        'reply_count', (select count(*) from public.bk_replies r where r.thread_id = t.id)
      ) order by t.pinned desc, t.last_activity_at desc)
      from public.bk_threads t
    ), '[]'::jsonb),
    'replies', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'thread_id', r.thread_id,
        'author_id', r.author_id,
        'body', r.body,
        'created_at', r.created_at,
        'updated_at', r.updated_at,
        'liked_by', coalesce((select jsonb_agg(l.user_id) from public.bk_reply_likes l where l.reply_id = r.id), '[]'::jsonb),
        'like_count', (select count(*) from public.bk_reply_likes l where l.reply_id = r.id)
      ) order by r.created_at asc)
      from public.bk_replies r
    ), '[]'::jsonb),
    'cars', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id,
        'owner_id', c.owner_id,
        'model', c.model,
        'shade', c.shade,
        'color', c.color,
        'plate', c.plate,
        'spec', c.spec,
        'status', c.status,
        'created_at', c.created_at
      ) order by c.created_at asc)
      from public.bk_cars c
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.bk_register(p_nick text, p_password text, p_roblox text default '')
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_nick text := regexp_replace(btrim(coalesce(p_nick, '')), '\s+', ' ', 'g');
  v_key text;
  v_roblox text := left(regexp_replace(btrim(coalesce(p_roblox, '')), '\s+', ' ', 'g'), 24);
  v_id text := public.bk_uid('u');
  v_token text := replace(gen_random_uuid()::text, '-', '');
begin
  if char_length(v_nick) < 2 or char_length(v_nick) > 24 then
    return jsonb_build_object('ok', false, 'error', 'Ник должен быть от 2 до 24 символов.');
  end if;
  if v_nick !~ '^[A-Za-zА-Яа-яЁё0-9 _.\-]+$' then
    return jsonb_build_object('ok', false, 'error', 'В нике можно использовать буквы, цифры, пробел, точку, дефис и _.');
  end if;
  if char_length(coalesce(p_password, '')) < 6 or char_length(coalesce(p_password, '')) > 72 then
    return jsonb_build_object('ok', false, 'error', 'Пароль должен быть от 6 до 72 символов.');
  end if;

  v_key := public.bk_norm(v_nick);
  if exists (select 1 from public.bk_users where nick_key = v_key) then
    return jsonb_build_object('ok', false, 'error', 'Этот ник уже занят. Выбери другой.');
  end if;

  begin
    insert into public.bk_users (id, nick, nick_key, pass_hash, role, roblox_nick)
    values (v_id, v_nick, v_key, extensions.crypt(p_password, extensions.gen_salt('bf', 10)), 'Новобранец', v_roblox);
    insert into public.bk_sessions (token, user_id) values (v_token, v_id);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'Этот ник уже занят. Выбери другой.');
  end;

  return jsonb_build_object('ok', true, 'token', v_token, 'user_id', v_id);
end;
$$;

create or replace function public.bk_login(p_nick text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_token text := replace(gen_random_uuid()::text, '-', '');
begin
  if btrim(coalesce(p_nick, '')) = '' or coalesce(p_password, '') = '' then
    return jsonb_build_object('ok', false, 'error', 'Введи ник и пароль.');
  end if;

  select * into v_user from public.bk_users where nick_key = public.bk_norm(p_nick) limit 1;

  if v_user.id is null or v_user.pass_hash <> extensions.crypt(p_password, v_user.pass_hash) then
    return jsonb_build_object('ok', false, 'error', 'Неверный ник или пароль.');
  end if;
  if v_user.banned then
    return jsonb_build_object('ok', false, 'error', 'Аккаунт заблокирован администрацией клана.');
  end if;

  insert into public.bk_sessions (token, user_id) values (v_token, v_user.id);
  update public.bk_users set last_seen = now() where id = v_user.id;

  delete from public.bk_sessions
  where user_id = v_user.id
    and token not in (
      select token from public.bk_sessions
      where user_id = v_user.id
      order by last_seen desc nulls last, created_at desc
      limit 10
    );

  return jsonb_build_object('ok', true, 'token', v_token, 'user_id', v_user.id);
end;
$$;

create or replace function public.bk_logout(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  delete from public.bk_sessions where token = coalesce(p_token, '');
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.bk_update_profile(p_token text, p_fields jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_nick text;
  v_key text;
  v_text text;
  v_url text;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;
  if p_fields is null or jsonb_typeof(p_fields) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Некорректные данные профиля.');
  end if;

  if p_fields ? 'nick' then
    v_nick := regexp_replace(btrim(coalesce(p_fields->>'nick', '')), '\s+', ' ', 'g');
    if char_length(v_nick) < 2 or char_length(v_nick) > 24 then
      return jsonb_build_object('ok', false, 'error', 'Ник должен быть от 2 до 24 символов.');
    end if;
    if v_nick !~ '^[A-Za-zА-Яа-яЁё0-9 _.\-]+$' then
      return jsonb_build_object('ok', false, 'error', 'В нике можно использовать буквы, цифры, пробел, точку, дефис и _.');
    end if;
    v_key := public.bk_norm(v_nick);
    if exists (select 1 from public.bk_users where nick_key = v_key and id <> v_user.id) then
      return jsonb_build_object('ok', false, 'error', 'Этот ник уже занят. Выбери другой.');
    end if;
    begin
      update public.bk_users set nick = v_nick, nick_key = v_key where id = v_user.id;
    exception when unique_violation then
      return jsonb_build_object('ok', false, 'error', 'Этот ник уже занят. Выбери другой.');
    end;
  end if;

  if p_fields ? 'status' then
    v_text := btrim(coalesce(p_fields->>'status', ''));
    if char_length(v_text) > 160 then
      return jsonb_build_object('ok', false, 'error', 'Статус — максимум 160 символов.');
    end if;
    update public.bk_users set status = v_text where id = v_user.id;
  end if;

  if p_fields ? 'bio' then
    v_text := btrim(coalesce(p_fields->>'bio', ''));
    if char_length(v_text) > 500 then
      return jsonb_build_object('ok', false, 'error', 'О себе — максимум 500 символов.');
    end if;
    update public.bk_users set bio = v_text where id = v_user.id;
  end if;

  if p_fields ? 'roblox_nick' then
    v_text := left(regexp_replace(btrim(coalesce(p_fields->>'roblox_nick', '')), '\s+', ' ', 'g'), 24);
    update public.bk_users set roblox_nick = v_text where id = v_user.id;
  end if;

  if p_fields ? 'avatar' then
    v_url := btrim(coalesce(p_fields->>'avatar', ''));
    if v_url <> '' and (v_url !~* '^https?://' or char_length(v_url) > 600) then
      return jsonb_build_object('ok', false, 'error', 'Некорректная ссылка на аватар.');
    end if;
    update public.bk_users set avatar = v_url where id = v_user.id;
  end if;

  if p_fields ? 'banner' then
    v_url := btrim(coalesce(p_fields->>'banner', ''));
    if v_url <> '' and (v_url !~* '^https?://' or char_length(v_url) > 600) then
      return jsonb_build_object('ok', false, 'error', 'Некорректная ссылка на баннер.');
    end if;
    update public.bk_users set banner = v_url where id = v_user.id;
  end if;

  return jsonb_build_object('ok', true, 'user', public.bk_public_user((select u from public.bk_users u where u.id = v_user.id)));
end;
$$;

create or replace function public.bk_change_password(p_token text, p_old text, p_new text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;
  if v_user.pass_hash <> extensions.crypt(coalesce(p_old, ''), v_user.pass_hash) then
    return jsonb_build_object('ok', false, 'error', 'Текущий пароль указан неверно.');
  end if;
  if char_length(coalesce(p_new, '')) < 6 or char_length(coalesce(p_new, '')) > 72 then
    return jsonb_build_object('ok', false, 'error', 'Новый пароль должен быть от 6 до 72 символов.');
  end if;

  update public.bk_users
  set pass_hash = extensions.crypt(p_new, extensions.gen_salt('bf', 10))
  where id = v_user.id;

  delete from public.bk_sessions where user_id = v_user.id and token <> p_token;
  return jsonb_build_object('ok', true);
end;
$$;

-- ---------- Темы и ответы ----------
create or replace function public.bk_create_thread(p_token text, p_category text, p_title text, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_category text := btrim(coalesce(p_category, ''));
  v_title text := regexp_replace(btrim(coalesce(p_title, '')), '\s+', ' ', 'g');
  v_body text := btrim(coalesce(p_body, ''));
  v_id text := public.bk_uid('t');
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;
  if not (v_category = any(array['news', 'recruit', 'fleet', 'events', 'talk', 'help'])) then
    return jsonb_build_object('ok', false, 'error', 'Выбери раздел форума.');
  end if;
  if char_length(v_title) < 6 or char_length(v_title) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Заголовок должен быть от 6 до 120 символов.');
  end if;
  if char_length(v_body) < 10 or char_length(v_body) > 6000 then
    return jsonb_build_object('ok', false, 'error', 'Текст темы должен быть от 10 до 6000 символов.');
  end if;
  if (select count(*) from public.bk_threads where author_id = v_user.id and created_at > now() - interval '10 minutes') >= 5 then
    return jsonb_build_object('ok', false, 'error', 'Слишком много новых тем за короткое время. Немного отдохни и попробуй снова.');
  end if;

  insert into public.bk_threads (id, category, title, body, author_id)
  values (v_id, v_category, v_title, v_body, v_user.id);

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.bk_update_thread(p_token text, p_id text, p_title text, p_body text, p_category text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_thread public.bk_threads;
  v_title text := regexp_replace(btrim(coalesce(p_title, '')), '\s+', ' ', 'g');
  v_body text := btrim(coalesce(p_body, ''));
  v_category text := btrim(coalesce(p_category, ''));
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;

  select * into v_thread from public.bk_threads where id = p_id;
  if v_thread.id is null then
    return jsonb_build_object('ok', false, 'error', 'Тема не найдена.');
  end if;
  if v_thread.author_id <> v_user.id and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Можно редактировать только свои темы.');
  end if;
  if v_thread.locked and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Тема закрыта — редактирование недоступно.');
  end if;
  if not (v_category = any(array['news', 'recruit', 'fleet', 'events', 'talk', 'help'])) then
    return jsonb_build_object('ok', false, 'error', 'Выбери раздел форума.');
  end if;
  if char_length(v_title) < 6 or char_length(v_title) > 120 then
    return jsonb_build_object('ok', false, 'error', 'Заголовок должен быть от 6 до 120 символов.');
  end if;
  if char_length(v_body) < 10 or char_length(v_body) > 6000 then
    return jsonb_build_object('ok', false, 'error', 'Текст темы должен быть от 10 до 6000 символов.');
  end if;

  update public.bk_threads
  set title = v_title, body = v_body, category = v_category, updated_at = now()
  where id = v_thread.id;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.bk_delete_thread(p_token text, p_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_thread public.bk_threads;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;

  select * into v_thread from public.bk_threads where id = p_id;
  if v_thread.id is null then
    return jsonb_build_object('ok', false, 'error', 'Тема не найдена.');
  end if;
  if v_thread.author_id <> v_user.id and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Можно удалять только свои темы.');
  end if;

  delete from public.bk_threads where id = v_thread.id;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.bk_set_thread_flags(p_token text, p_id text, p_pinned boolean, p_locked boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null or not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Доступно только администрации клана.');
  end if;

  update public.bk_threads
  set pinned = coalesce(p_pinned, false), locked = coalesce(p_locked, false)
  where id = p_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Тема не найдена.');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.bk_create_reply(p_token text, p_thread_id text, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_thread public.bk_threads;
  v_body text := btrim(coalesce(p_body, ''));
  v_id text := public.bk_uid('r');
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;

  select * into v_thread from public.bk_threads where id = p_thread_id;
  if v_thread.id is null then
    return jsonb_build_object('ok', false, 'error', 'Тема не найдена.');
  end if;
  if v_thread.locked and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Тема закрыта — новые ответы недоступны.');
  end if;
  if char_length(v_body) < 2 or char_length(v_body) > 3000 then
    return jsonb_build_object('ok', false, 'error', 'Ответ должен быть от 2 до 3000 символов.');
  end if;
  if (select count(*) from public.bk_replies where author_id = v_user.id and created_at > now() - interval '5 minutes') >= 20 then
    return jsonb_build_object('ok', false, 'error', 'Слишком много сообщений подряд. Сделай небольшую паузу.');
  end if;

  insert into public.bk_replies (id, thread_id, author_id, body)
  values (v_id, v_thread.id, v_user.id, v_body);
  update public.bk_threads set last_activity_at = now() where id = v_thread.id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.bk_update_reply(p_token text, p_id text, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_reply public.bk_replies;
  v_body text := btrim(coalesce(p_body, ''));
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;

  select * into v_reply from public.bk_replies where id = p_id;
  if v_reply.id is null then
    return jsonb_build_object('ok', false, 'error', 'Ответ не найден.');
  end if;
  if v_reply.author_id <> v_user.id and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Можно редактировать только свои ответы.');
  end if;
  if char_length(v_body) < 2 or char_length(v_body) > 3000 then
    return jsonb_build_object('ok', false, 'error', 'Ответ должен быть от 2 до 3000 символов.');
  end if;

  update public.bk_replies set body = v_body, updated_at = now() where id = v_reply.id;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.bk_delete_reply(p_token text, p_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_reply public.bk_replies;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;

  select * into v_reply from public.bk_replies where id = p_id;
  if v_reply.id is null then
    return jsonb_build_object('ok', false, 'error', 'Ответ не найден.');
  end if;
  if v_reply.author_id <> v_user.id and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Можно удалять только свои ответы.');
  end if;

  delete from public.bk_replies where id = v_reply.id;
  update public.bk_threads t
  set last_activity_at = greatest(
    t.created_at,
    coalesce((select max(r.created_at) from public.bk_replies r where r.thread_id = t.id), t.created_at)
  )
  where t.id = v_reply.thread_id;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.bk_toggle_thread_like(p_token text, p_thread_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_liked boolean;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Войди в аккаунт, чтобы ставить лайки.');
  end if;
  if not exists (select 1 from public.bk_threads where id = p_thread_id) then
    return jsonb_build_object('ok', false, 'error', 'Тема не найдена.');
  end if;

  if exists (select 1 from public.bk_likes where thread_id = p_thread_id and user_id = v_user.id) then
    delete from public.bk_likes where thread_id = p_thread_id and user_id = v_user.id;
    v_liked := false;
  else
    insert into public.bk_likes (thread_id, user_id) values (p_thread_id, v_user.id);
    v_liked := true;
  end if;

  return jsonb_build_object('ok', true, 'liked', v_liked, 'like_count', (select count(*) from public.bk_likes where thread_id = p_thread_id));
end;
$$;

create or replace function public.bk_toggle_reply_like(p_token text, p_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_liked boolean;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Войди в аккаунт, чтобы ставить лайки.');
  end if;
  if not exists (select 1 from public.bk_replies where id = p_id) then
    return jsonb_build_object('ok', false, 'error', 'Ответ не найден.');
  end if;

  if exists (select 1 from public.bk_reply_likes where reply_id = p_id and user_id = v_user.id) then
    delete from public.bk_reply_likes where reply_id = p_id and user_id = v_user.id;
    v_liked := false;
  else
    insert into public.bk_reply_likes (reply_id, user_id) values (p_id, v_user.id);
    v_liked := true;
  end if;

  return jsonb_build_object('ok', true, 'liked', v_liked, 'like_count', (select count(*) from public.bk_reply_likes where reply_id = p_id));
end;
$$;

create or replace function public.bk_bump_view(p_thread_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_views integer;
begin
  update public.bk_threads set views = views + 1 where id = p_thread_id returning views into v_views;
  if v_views is null then
    return jsonb_build_object('ok', false, 'error', 'Тема не найдена.');
  end if;
  return jsonb_build_object('ok', true, 'views', v_views);
end;
$$;

-- ---------- Автопарк ----------
create or replace function public.bk_save_car(p_token text, p_id text, p_fields jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_car public.bk_cars;
  v_id text;
  v_model text;
  v_shade text;
  v_color text;
  v_plate text;
  v_spec text;
  v_status text;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;
  if p_fields is null or jsonb_typeof(p_fields) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Некорректные данные автомобиля.');
  end if;

  v_model := btrim(coalesce(p_fields->>'model', ''));
  if not (v_model = any(array[
    '911 Carrera', '911 Carrera S', '911 Carrera 4S', '911 Targa 4S', '911 Turbo S',
    '911 Turbo 50 Years', '911 GT3', '911 GT3 RS', '911 Dakar', '911 Sport Classic'
  ])) then
    return jsonb_build_object('ok', false, 'error', 'Выбери модель Porsche 911 из списка.');
  end if;

  v_shade := btrim(coalesce(p_fields->>'shade', ''));
  v_color := case v_shade
    when 'Неоновая роза' then '#ff2e93'
    when 'Розовый кварц' then '#ff7eb6'
    when 'Пудровая сакура' then '#ffb3d9'
    when 'Фуксия' then '#e83e8c'
    when 'Барби' then '#ff5fa2'
    when 'Тёмная роза' then '#c2256f'
    when 'Зефир' then '#ffc2df'
    when 'Кислотный розовый' then '#ff4fa3'
    else null
  end;
  if v_color is null then
    return jsonb_build_object('ok', false, 'error', 'Цвет должен быть розовым — выбери оттенок из палитры клана.');
  end if;

  v_plate := upper(btrim(coalesce(p_fields->>'plate', '')));
  if char_length(v_plate) < 3 or char_length(v_plate) > 12 then
    return jsonb_build_object('ok', false, 'error', 'Номер должен быть от 3 до 12 символов.');
  end if;
  if v_plate !~ '^[A-ZА-ЯЁ0-9 \-]+$' then
    return jsonb_build_object('ok', false, 'error', 'В номере можно использовать буквы, цифры, пробел и дефис.');
  end if;

  v_spec := btrim(coalesce(p_fields->>'spec', ''));
  if v_spec = '' then
    v_spec := '3.0 Twin-Turbo • 450 л.с.';
  end if;
  if char_length(v_spec) > 80 then
    return jsonb_build_object('ok', false, 'error', 'Описание характеристик — максимум 80 символов.');
  end if;

  v_status := btrim(coalesce(p_fields->>'status', 'В строю'));
  if not (v_status = any(array['В строю', 'В гараже', 'На тюнинге'])) then
    return jsonb_build_object('ok', false, 'error', 'Выбери статус автомобиля.');
  end if;

  if p_id is null or btrim(p_id) = '' then
    if exists (select 1 from public.bk_cars where owner_id = v_user.id) then
      return jsonb_build_object('ok', false, 'error', 'У тебя уже есть Porsche 911 в автопарке — отредактируй свою карточку.');
    end if;
    v_id := public.bk_uid('c');
    begin
      insert into public.bk_cars (id, owner_id, model, shade, color, plate, spec, status)
      values (v_id, v_user.id, v_model, v_shade, v_color, v_plate, v_spec, v_status);
    exception when unique_violation then
      return jsonb_build_object('ok', false, 'error', 'Такой номер уже занят. Придумай другой.');
    end;
    return jsonb_build_object('ok', true, 'id', v_id);
  end if;

  select * into v_car from public.bk_cars where id = p_id for update;
  if v_car.id is null then
    return jsonb_build_object('ok', false, 'error', 'Автомобиль не найден.');
  end if;
  if v_car.owner_id <> v_user.id and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Можно редактировать только свой автомобиль.');
  end if;

  begin
    update public.bk_cars
    set model = v_model, shade = v_shade, color = v_color, plate = v_plate, spec = v_spec, status = v_status
    where id = v_car.id;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'Такой номер уже занят. Придумай другой.');
  end;

  return jsonb_build_object('ok', true, 'id', v_car.id);
end;
$$;

create or replace function public.bk_delete_car(p_token text, p_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_car public.bk_cars;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null then
    return jsonb_build_object('ok', false, 'error', 'Нужно войти в аккаунт.');
  end if;

  select * into v_car from public.bk_cars where id = p_id;
  if v_car.id is null then
    return jsonb_build_object('ok', false, 'error', 'Автомобиль не найден.');
  end if;
  if v_car.owner_id <> v_user.id and not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Можно удалять только свой автомобиль.');
  end if;

  delete from public.bk_cars where id = v_car.id;
  return jsonb_build_object('ok', true);
end;
$$;

-- ---------- Администрирование ----------
create or replace function public.bk_admin_update_user(p_token text, p_target_id text, p_fields jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_target public.bk_users;
  v_role text;
  v_banned boolean;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null or not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Доступно только администрации клана.');
  end if;
  if p_fields is null or jsonb_typeof(p_fields) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Некорректные данные.');
  end if;

  select * into v_target from public.bk_users where id = p_target_id for update;
  if v_target.id is null then
    return jsonb_build_object('ok', false, 'error', 'Участник не найден.');
  end if;

  if p_fields ? 'role' then
    v_role := btrim(coalesce(p_fields->>'role', ''));
    if not (v_role = any(array[
      'Лидер клана', 'Зам лидера', 'Офицер автопарка', 'Офицер', 'Механик', 'Рекрутер', 'Боец', 'Новобранец'
    ])) then
      return jsonb_build_object('ok', false, 'error', 'Выбери роль из списка.');
    end if;
    update public.bk_users set role = v_role where id = v_target.id;
  end if;

  if p_fields ? 'banned' then
    v_banned := coalesce((p_fields->>'banned')::boolean, false);
    if v_banned and v_target.id = v_user.id then
      return jsonb_build_object('ok', false, 'error', 'Нельзя заблокировать самого себя.');
    end if;
    update public.bk_users set banned = v_banned where id = v_target.id;
    if v_banned then
      delete from public.bk_sessions where user_id = v_target.id;
    end if;
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.bk_admin_reset_password(p_token text, p_target_id text, p_new_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user public.bk_users;
  v_target public.bk_users;
begin
  v_user := public.bk_session_user(p_token);
  if v_user.id is null or not v_user.admin then
    return jsonb_build_object('ok', false, 'error', 'Доступно только администрации клана.');
  end if;
  if char_length(coalesce(p_new_password, '')) < 6 or char_length(coalesce(p_new_password, '')) > 72 then
    return jsonb_build_object('ok', false, 'error', 'Новый пароль должен быть от 6 до 72 символов.');
  end if;

  select * into v_target from public.bk_users where id = p_target_id;
  if v_target.id is null then
    return jsonb_build_object('ok', false, 'error', 'Участник не найден.');
  end if;

  update public.bk_users
  set pass_hash = extensions.crypt(p_new_password, extensions.gen_salt('bf', 10))
  where id = v_target.id;

  delete from public.bk_sessions where user_id = v_target.id and token <> case when v_target.id = v_user.id then p_token else '' end;
  return jsonb_build_object('ok', true);
end;
$$;

-- ---------- Закрываем прямой доступ к таблицам ----------
alter table public.bk_users enable row level security;
alter table public.bk_sessions enable row level security;
alter table public.bk_threads enable row level security;
alter table public.bk_replies enable row level security;
alter table public.bk_likes enable row level security;
alter table public.bk_reply_likes enable row level security;
alter table public.bk_cars enable row level security;

revoke all on table public.bk_users, public.bk_sessions, public.bk_threads, public.bk_replies,
  public.bk_likes, public.bk_reply_likes, public.bk_cars
  from anon, authenticated;

-- Служебные функции — только для внутреннего использования
revoke all on function public.bk_norm(text) from public, anon, authenticated;
revoke all on function public.bk_uid(text) from public, anon, authenticated;
revoke all on function public.bk_public_user(public.bk_users) from public, anon, authenticated;
revoke all on function public.bk_session_user(text) from public, anon, authenticated;

-- RPC: сначала закрываем от public, затем открываем anon/authenticated
revoke all on function public.bk_bootstrap(text) from public;
revoke all on function public.bk_register(text, text, text) from public;
revoke all on function public.bk_login(text, text) from public;
revoke all on function public.bk_logout(text) from public;
revoke all on function public.bk_update_profile(text, jsonb) from public;
revoke all on function public.bk_change_password(text, text, text) from public;
revoke all on function public.bk_create_thread(text, text, text, text) from public;
revoke all on function public.bk_update_thread(text, text, text, text, text) from public;
revoke all on function public.bk_delete_thread(text, text) from public;
revoke all on function public.bk_set_thread_flags(text, text, boolean, boolean) from public;
revoke all on function public.bk_create_reply(text, text, text) from public;
revoke all on function public.bk_update_reply(text, text, text) from public;
revoke all on function public.bk_delete_reply(text, text) from public;
revoke all on function public.bk_toggle_thread_like(text, text) from public;
revoke all on function public.bk_toggle_reply_like(text, text) from public;
revoke all on function public.bk_bump_view(text) from public;
revoke all on function public.bk_save_car(text, text, jsonb) from public;
revoke all on function public.bk_delete_car(text, text) from public;
revoke all on function public.bk_admin_update_user(text, text, jsonb) from public;
revoke all on function public.bk_admin_reset_password(text, text, text) from public;

grant execute on function public.bk_bootstrap(text) to anon, authenticated;
grant execute on function public.bk_register(text, text, text) to anon, authenticated;
grant execute on function public.bk_login(text, text) to anon, authenticated;
grant execute on function public.bk_logout(text) to anon, authenticated;
grant execute on function public.bk_update_profile(text, jsonb) to anon, authenticated;
grant execute on function public.bk_change_password(text, text, text) to anon, authenticated;
grant execute on function public.bk_create_thread(text, text, text, text) to anon, authenticated;
grant execute on function public.bk_update_thread(text, text, text, text, text) to anon, authenticated;
grant execute on function public.bk_delete_thread(text, text) to anon, authenticated;
grant execute on function public.bk_set_thread_flags(text, text, boolean, boolean) to anon, authenticated;
grant execute on function public.bk_create_reply(text, text, text) to anon, authenticated;
grant execute on function public.bk_update_reply(text, text, text) to anon, authenticated;
grant execute on function public.bk_delete_reply(text, text) to anon, authenticated;
grant execute on function public.bk_toggle_thread_like(text, text) to anon, authenticated;
grant execute on function public.bk_toggle_reply_like(text, text) to anon, authenticated;
grant execute on function public.bk_bump_view(text) to anon, authenticated;
grant execute on function public.bk_save_car(text, text, jsonb) to anon, authenticated;
grant execute on function public.bk_delete_car(text, text) to anon, authenticated;
grant execute on function public.bk_admin_update_user(text, text, jsonb) to anon, authenticated;
grant execute on function public.bk_admin_reset_password(text, text, text) to anon, authenticated;

-- ---------- Хранилище для аватаров, баннеров и картинок ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kiski-images', 'kiski-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "kiski images public upload" on storage.objects;
create policy "kiski images public upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'kiski-images');

drop policy if exists "kiski images public read" on storage.objects;
create policy "kiski images public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'kiski-images');

-- Попросить PostgREST подхватить новые функции и таблицы
notify pgrst, 'reload schema';
notify pgrst, 'reload config';
