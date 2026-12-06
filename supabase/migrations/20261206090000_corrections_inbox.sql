-- Apply ONLY to the dedicated AlreadyPicked Supabase project.
-- No changes to existing tables or permissions outside these new objects.
begin;
create schema if not exists alreadypicked_private;
revoke all on schema alreadypicked_private from public, anon, authenticated, service_role;
create table alreadypicked_private.corrections (
 id uuid primary key,
 slug text not null check (length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 guide_title text not null check (length(guide_title) between 1 and 300),
 product_id text check (product_id ~ '^[A-Z0-9]{10}$'),
 product_name text check (length(product_name) <= 500),
 reason text not null check (reason in ('Incorrect product information','Outdated or unavailable product','Incorrect buying advice','Other issue')),
 comment text not null default '' check (length(comment) <= 600),
 status text not null default 'New' check (status in ('New','In Review','Resolved','Dismissed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check ((product_id is null) = (product_name is null))
);
create index corrections_status_updated on alreadypicked_private.corrections(status,updated_at desc,id);
create table alreadypicked_private.correction_dedup (
 fingerprint text primary key check (fingerprint ~ '^[0-9a-f]{64}$'),
 report_id uuid not null references alreadypicked_private.corrections(id) on delete cascade,
 expires_at timestamptz not null
);
create table alreadypicked_private.correction_limits (
 bucket text primary key,
 hits integer not null check(hits > 0),
 expires_at timestamptz not null
);
alter table alreadypicked_private.corrections enable row level security;
alter table alreadypicked_private.correction_dedup enable row level security;
alter table alreadypicked_private.correction_limits enable row level security;
revoke all on all tables in schema alreadypicked_private from public, anon, authenticated, service_role;
-- RPCs are callable only by the trusted application backend. Tables are not exposed.
-- Serialized creation ensures atomic limits, deduplication and capacity even under concurrency.
create function public.ap_corrections_submit(p_id uuid,p_slug text,p_guide_title text,p_product_id text,p_product_name text,p_reason text,p_comment text,p_fingerprint text,p_network text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 n integer; existing uuid; t timestamptz := now();
begin
 if p_network is null or p_network !~ '^[0-9a-f]{64}$' or p_fingerprint is null or p_fingerprint !~ '^[0-9a-f]{64}$' then raise exception 'Invalid digest'; end if;
 perform pg_advisory_xact_lock(72401620261206);
 delete from alreadypicked_private.correction_limits where expires_at <= t;
 delete from alreadypicked_private.correction_dedup where expires_at <= t;
 insert into alreadypicked_private.correction_limits(bucket,hits,expires_at) values('net:'||p_network,1,t+interval '1 hour')
 on conflict(bucket) do update set hits=alreadypicked_private.correction_limits.hits+1 returning hits into n;
 if n>10 then return jsonb_build_object('outcome','limited','id','');end if;
 insert into alreadypicked_private.correction_limits(bucket,hits,expires_at) values('global',1,t+interval '1 hour')
 on conflict(bucket) do update set hits=alreadypicked_private.correction_limits.hits+1 returning hits into n;
 if n>200 then return jsonb_build_object('outcome','limited','id','');end if;
 select report_id into existing from alreadypicked_private.correction_dedup where fingerprint=p_fingerprint;
 if existing is not null then return jsonb_build_object('outcome','duplicate','id',existing);end if;
 if (select count(*) from alreadypicked_private.corrections)>=5000 then return jsonb_build_object('outcome','full','id','');end if;
 insert into alreadypicked_private.corrections(id,slug,guide_title,product_id,product_name,reason,comment)
 values(p_id,p_slug,p_guide_title,p_product_id,p_product_name,p_reason,p_comment);
 insert into alreadypicked_private.correction_dedup values(p_fingerprint,p_id,t+interval '24 hours');
 return jsonb_build_object('outcome','created','id',p_id);
end $$;
create function public.ap_corrections_counts() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('New',count(*) filter(where status='New'),'In Review',count(*) filter(where status='In Review'),'Resolved',count(*) filter(where status='Resolved'),'Dismissed',count(*) filter(where status='Dismissed')) from alreadypicked_private.corrections
$$;
create function public.ap_corrections_list(p_status text,p_offset integer) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if p_status is null or p_status not in ('New','In Review','Resolved','Dismissed') or p_offset is null or p_offset<0 or p_offset>4975 then raise exception 'Invalid list parameters';end if;
 return jsonb_build_object('total',(select count(*) from alreadypicked_private.corrections where status=p_status),'records',coalesce((
 select jsonb_agg(jsonb_build_object('id',q.id,'slug',q.slug,'guideTitle',q.guide_title,'productId',q.product_id,'productName',q.product_name,'reason',q.reason,'comment',q.comment,'status',q.status,'createdAt',q.created_at,'updatedAt',q.updated_at) order by q.updated_at desc,q.id)
 from (select * from alreadypicked_private.corrections where status=p_status order by updated_at desc,id limit 25 offset p_offset) q),'[]'::jsonb));
end $$;
create function public.ap_corrections_update(p_id uuid,p_status text,p_previous text) returns integer language plpgsql security definer set search_path='' as $$
declare current_status text;
begin
 if p_status is null or p_previous is null or p_status not in ('New','In Review','Resolved','Dismissed') or p_previous not in ('New','In Review','Resolved','Dismissed') then raise exception 'Invalid status';end if;
 select status into current_status from alreadypicked_private.corrections where id=p_id for update;
 if not found then return 0;end if;
 if current_status<>p_previous then return -1;end if;
 update alreadypicked_private.corrections set status=p_status,updated_at=now() where id=p_id;
 return 1;
end $$;
create function public.ap_corrections_remove(p_id uuid) returns integer language plpgsql security definer set search_path='' as $$
declare current_status text;
begin
 select status into current_status from alreadypicked_private.corrections where id=p_id for update;
 if not found then return 0;end if;
 if current_status not in ('Resolved','Dismissed') then return -1;end if;
 delete from alreadypicked_private.corrections where id=p_id;
 return 1;
end $$;
revoke all on function public.ap_corrections_submit(uuid,text,text,text,text,text,text,text,text) from public,anon,authenticated,service_role;
revoke all on function public.ap_corrections_counts() from public,anon,authenticated,service_role;
revoke all on function public.ap_corrections_list(text,integer) from public,anon,authenticated,service_role;
revoke all on function public.ap_corrections_update(uuid,text,text) from public,anon,authenticated,service_role;
revoke all on function public.ap_corrections_remove(uuid) from public,anon,authenticated,service_role;
grant execute on function public.ap_corrections_submit(uuid,text,text,text,text,text,text,text,text) to service_role;
grant execute on function public.ap_corrections_counts() to service_role;
grant execute on function public.ap_corrections_list(text,integer) to service_role;
grant execute on function public.ap_corrections_update(uuid,text,text) to service_role;
grant execute on function public.ap_corrections_remove(uuid) to service_role;
notify pgrst,'reload schema';
commit;
