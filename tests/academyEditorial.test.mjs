import test from 'node:test'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
const fixture = new URL('../supabase/migrations/20261227025451_academy_editorial_modules.sql',import.meta.url)
const admin='00000000-0000-4000-8000-000000000001',user='00000000-0000-4000-8000-000000000002'
test('curriculum seed preserves lesson IDs, drafts and admin-only editing/aggregates',async t=>{
 const db=new PGlite();t.after(()=>db.close())
 await db.exec(`
 CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE SCHEMA lovia_private;
 GRANT USAGE ON SCHEMA public,auth TO anon,authenticated; GRANT USAGE ON SCHEMA lovia_private TO authenticated;
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT auth.uid()='${admin}'::uuid $$;
 CREATE TABLE auth.users(id uuid PRIMARY KEY,created_at timestamptz DEFAULT now(),last_sign_in_at timestamptz DEFAULT now(),deleted_at timestamptz,is_anonymous boolean DEFAULT false);
 CREATE TABLE auth.audit_log_entries(created_at timestamptz DEFAULT now(),payload jsonb);
 CREATE TABLE public.profiles(id uuid primary key,onboarding_completed boolean);
 CREATE TABLE public.analytics_events(timestamp timestamptz DEFAULT now());
 CREATE TABLE public.growth_modules(id text primary key,title text,subtitle text,icon_name text,color text,author text,duration text,benefit text,science_basis text,key_research text,required_tier text,order_index integer);
 CREATE TABLE public.growth_module_lessons(id text primary key,module_id text references public.growth_modules,title text,duration text,type text,content_type text,content_url text,description text,rich_content text,order_index integer);
 CREATE TABLE public.growth_progress(user_id uuid,lesson_id text references public.growth_module_lessons,completed boolean,completed_at timestamptz DEFAULT now(),reflection_answer text,PRIMARY KEY(user_id,lesson_id));
 ALTER TABLE public.growth_module_lessons ENABLE ROW LEVEL SECURITY;
 CREATE POLICY "Lectura publica de growth_module_lessons" ON public.growth_module_lessons FOR SELECT USING(true);
 GRANT SELECT ON public.growth_module_lessons TO anon,authenticated;
 INSERT INTO auth.users(id) VALUES('${admin}'),('${user}');
 INSERT INTO public.profiles VALUES('${admin}',true),('${user}',false);
 INSERT INTO public.growth_modules(id,title) VALUES('ie','old module');
 INSERT INTO public.growth_module_lessons(id,module_id,title) VALUES('ie-5','ie','old lesson');
 INSERT INTO public.growth_progress(user_id,lesson_id,completed,reflection_answer) VALUES('${user}','ie-5',true,'fixture');
 INSERT INTO auth.audit_log_entries(payload) VALUES('{"action":"login"}');
 `)
 await db.exec(await readFile(fixture,'utf8'))
 assert.equal((await db.query('select count(*)::int n from public.growth_modules')).rows[0].n,7)
 assert.equal((await db.query('select count(*)::int n from public.growth_module_lessons')).rows[0].n,35)
 assert.equal((await db.query("select count(*)::int n from public.growth_module_lessons where jsonb_array_length(source_links)>0 AND char_length(rich_content)>400")).rows[0].n,35)
 assert.equal((await db.query("select count(*)::int n from public.growth_progress where lesson_id='ie-5' and completed")).rows[0].n,1)
 for(const row of (await db.query('select module_id,count(*)::int n from public.growth_module_lessons group by module_id')).rows)assert.equal(row.n,5)
 const as=async(id,fn,role='authenticated')=>{await db.exec('set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id??'']);try{return await fn()}finally{await db.exec('reset role')}}
 await assert.rejects(()=>as(null,()=>db.query('select public.admin_academy_metrics_v1()'),'anon'))
 await assert.rejects(()=>as(user,()=>db.query('select public.admin_academy_metrics_v1()')),e=>e.code==='42501')
 const [metrics]=(await as(admin,()=>db.query('select public.admin_academy_metrics_v1() as metrics'))).rows
 assert.equal(metrics.metrics.accounts_total,2);assert.equal(metrics.metrics.audit_login_events_30d,1);assert.equal(metrics.metrics.lessons_completed_30d,1)
 assert.ok(!JSON.stringify(metrics).includes('fixture'))
 await assert.rejects(()=>as(user,()=>db.query("insert into public.growth_module_lessons(id,module_id,title) values('bad','ie','bad')")),e=>e.code==='42501')
 await as(admin,()=>db.query("insert into public.growth_module_lessons(id,module_id,title) values('draft-1','ie','draft')"))
 assert.equal((await as(null,()=>db.query("select id from public.growth_module_lessons where id='draft-1'"),'anon')).rows.length,0)
 assert.equal((await as(user,()=>db.query("select id from public.growth_module_lessons where id='draft-1'"))).rows.length,0)
 assert.equal((await as(admin,()=>db.query("select id from public.growth_module_lessons where id='draft-1'"))).rows.length,1)
 await as(admin,()=>db.query("update public.growth_module_lessons set publication_status='published' where id='draft-1'"))
 assert.equal((await as(null,()=>db.query("select id from public.growth_module_lessons where id='draft-1'"),'anon')).rows.length,1)
})
