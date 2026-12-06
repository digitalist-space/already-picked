\set ON_ERROR_STOP on
-- Supabase API roles must not access tables or RPCs directly.
do $$begin
 if has_schema_privilege('anon','alreadypicked_private','USAGE') or has_schema_privilege('authenticated','alreadypicked_private','USAGE') then raise exception 'Private schema exposed';end if;
 if has_function_privilege('anon','public.ap_corrections_counts()','EXECUTE') or has_function_privilege('authenticated','public.ap_corrections_counts()','EXECUTE') then raise exception 'Public RPC exposed';end if;
 if has_function_privilege('anon','public.ap_corrections_submit(uuid,text,text,text,text,text,text,text,text)','EXECUTE') or has_function_privilege('authenticated','public.ap_corrections_submit(uuid,text,text,text,text,text,text,text,text)','EXECUTE') then raise exception 'Public submit exposed';end if;
 if not (select relrowsecurity from pg_class where oid='alreadypicked_private.corrections'::regclass) then raise exception 'RLS disabled';end if;
end$$;
set role service_role;
do $$declare
 a uuid:='12345678-1234-4234-8234-123456789abc'; b uuid:='22345678-1234-4234-8234-123456789abc';
 r jsonb; n integer;
begin
 if (public.ap_corrections_counts()->>'New')::integer<>0 then raise exception 'Nonempty fixture';end if;
 r:=public.ap_corrections_submit(a,'book-guide','Book guide','B012345678','Book light','Other issue','CI test',repeat('a',64),repeat('b',64));
 if r->>'outcome'<>'created' then raise exception 'Submit failed';end if;
 r:=public.ap_corrections_submit(b,'book-guide','Book guide','B012345678','Book light','Other issue','CI test',repeat('a',64),repeat('b',64));
 if r->>'outcome'<>'duplicate' or r->>'id'<>a::text then raise exception 'Duplicate failed';end if;
 r:=public.ap_corrections_list('New',0);
 if (r->>'total')::int<>1 or r->'records'->0->>'productName'<>'Book light' then raise exception 'List failed';end if;
 if public.ap_corrections_update(a,'Resolved','In Review')<>-1 then raise exception 'CAS failed';end if;
 if public.ap_corrections_remove(a)<>-1 then raise exception 'Unclosed deletion';end if;
 if public.ap_corrections_update(a,'In Review','New')<>1 then raise exception 'Review failed';end if;
 if public.ap_corrections_update(a,'Resolved','In Review')<>1 then raise exception 'Resolve failed';end if;
 if (public.ap_corrections_counts()->>'Resolved')::int<>1 then raise exception 'Count failed';end if;
 if public.ap_corrections_remove(a)<>1 then raise exception 'Delete failed';end if;
 if public.ap_corrections_submit(b,'book-guide','Book guide',null,null,'Other issue','CI test',repeat('a',64),repeat('b',64))->>'outcome'<>'created' then raise exception 'Deleted dedup retained';end if;
 for n in 1..7 loop
 r:=public.ap_corrections_submit(gen_random_uuid(),'book-guide','Book guide',null,null,'Other issue','test',lpad(n::text,64,'0'),repeat('b',64));
 if r->>'outcome'<>'created' then raise exception 'Rate limit too early';end if;
 end loop;
 r:=public.ap_corrections_submit(gen_random_uuid(),'book-guide','Book guide',null,null,'Other issue','test',repeat('c',64),repeat('b',64));
 if r->>'outcome'<>'limited' then raise exception 'Rate limit failed';end if;
end$$;
reset role;
select 'PostgreSQL corrections integration passed' as result;
