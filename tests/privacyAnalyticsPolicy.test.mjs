import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
test('analytics and sensitive-write policies enforce opt-in and ownership',async t=>{
 const db=new PGlite(); t.after(()=>db.close());
 const A='00000000-0000-4000-8000-000000000001',B='00000000-0000-4000-8000-000000000002';
 await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth; CREATE SCHEMA lovia_private;
 CREATE TABLE auth.users(id uuid PRIMARY KEY); INSERT INTO auth.users VALUES ('${A}'),('${B}');
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 GRANT USAGE ON SCHEMA auth, public,lovia_private TO authenticated,anon;
 CREATE TABLE public.legal_acceptances(user_id uuid primary key, sensitive_data_consent boolean);
 INSERT INTO public.legal_acceptances VALUES ('${A}',false),('${B}',true);
 ALTER TABLE public.legal_acceptances ENABLE ROW LEVEL SECURITY;
 GRANT SELECT ON public.legal_acceptances TO authenticated;
 CREATE POLICY receipt_own ON public.legal_acceptances FOR SELECT TO authenticated USING(user_id=auth.uid());
 CREATE FUNCTION public.has_sensitive_data_consent() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT EXISTS(SELECT 1 FROM public.legal_acceptances WHERE user_id=auth.uid() AND sensitive_data_consent); $$;
 CREATE TABLE public.analytics_events(id uuid DEFAULT gen_random_uuid(),user_id uuid,event_type text,properties jsonb,timestamp timestamptz DEFAULT now());
 ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
 GRANT INSERT,SELECT ON public.analytics_events TO authenticated,anon;
 CREATE POLICY "Permitir inserciones publicas en analytics_events" ON public.analytics_events FOR INSERT WITH CHECK(true);
 CREATE TABLE public.growth_progress(user_id uuid, lesson_id text,reflection_answer text, completed boolean, PRIMARY KEY(user_id,lesson_id));`);
 for(const table of ['journal_entries','assessments_raw','assessment_answers']) await db.exec(`CREATE TABLE public.${table}(user_id uuid,answer text)`);
 for(const table of ['growth_progress','journal_entries','assessments_raw','assessment_answers']){
   await db.exec(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY; GRANT SELECT,INSERT,UPDATE,DELETE ON public.${table} TO authenticated; CREATE POLICY own ON public.${table} FOR ALL TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());`);
 }
 await db.exec(await readFile(new URL('../supabase/migrations/20261230002703_lovia_privacy_analytics.sql',import.meta.url),'utf8'));
 const as=async(id,fn,role='authenticated')=>{await db.exec('SET ROLE '+role); await db.query("SELECT set_config('request.jwt.claim.sub',$1,false)",[id??'']);try{return await fn()}finally{await db.exec('RESET ROLE')}};
 const denied=async f=>assert.rejects(f,e=>e.code==='42501');
 const event=(id,type='module_started',props='{}')=>db.query('insert into public.analytics_events(user_id,event_type,properties) values($1,$2,$3::jsonb)',[id,type,props]);
 await denied(()=>as(null,()=>event(A),'anon'));
 await denied(()=>as(A,()=>event(A)));
 await denied(()=>as(A,()=>db.query('insert into public.analytics_preferences(user_id,allowed) values($1,true)',[B])));
 await as(A,()=>db.query('insert into public.analytics_preferences(user_id,allowed) values($1,true)',[A]));
 await as(A,()=>event(A));
 await denied(()=>as(A,()=>event(B)));
 await denied(()=>as(A,()=>event(A,'forged')));
 await denied(()=>as(A,()=>event(A,'module_started','{"private":"x"}')));
 await denied(()=>as(A,()=>db.query("insert into public.analytics_events(user_id,event_type,properties,timestamp) values($1,'module_started','{}',now())",[A])));
 await as(A,()=>db.query('update public.analytics_preferences set allowed=false where user_id=$1',[A]));
 await denied(()=>as(A,()=>event(A)));
 const progress=(id,text)=>db.query('insert into public.growth_progress values($1,$2,$3,true) on conflict(user_id,lesson_id) do update set reflection_answer=excluded.reflection_answer',[id,'lesson',text]);
 await as(A,()=>progress(A,null));
 await denied(()=>as(A,()=>progress(A,'private')));
 await as(B,()=>progress(B,'private'));
 await db.query('update public.legal_acceptances set sensitive_data_consent=false where user_id=$1',[B]);
 assert.equal((await as(B,()=>db.query('select * from public.growth_progress'))).rows.length,1);
 await as(B,()=>progress(B,null));
 for(const table of ['journal_entries','assessments_raw','assessment_answers']){
   await denied(()=>as(A,()=>db.query(`insert into public.${table} values($1,'private')`,[A])));
   await db.query('update public.legal_acceptances set sensitive_data_consent=true where user_id=$1',[B]);
   await as(B,()=>db.query(`insert into public.${table} values($1,'private')`,[B]));
   await db.query('update public.legal_acceptances set sensitive_data_consent=false where user_id=$1',[B]);
   assert.equal((await as(B,()=>db.query(`select * from public.${table}`))).rows.length,1);
   assert.equal((await as(B,()=>db.query(`delete from public.${table} returning *`))).rows.length,1);
 }
 assert.equal((await db.query('select count(*)::int as n from public.analytics_events')).rows[0].n,1);
})
