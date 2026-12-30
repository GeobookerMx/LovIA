"""Generate the seed section from the reviewed, editable curriculum JSON."""
import json
from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'content/academy/curriculum.es.json').read_text())
def quote(x):
    if x is None: return 'NULL'
    return "'" + str(x).replace("'","''") + "'"
def js(x): return quote(json.dumps(x,ensure_ascii=False,separators=(',',':'))) + '::jsonb'
def line(values): return '(' + ','.join(values) + ')'
m=[]
for item in data['modules']:
    keys=['id','title','subtitle','icon_name','color','author','duration','benefit','science_basis','key_research']
    m.append(line([quote(item[k]) for k in keys]+['\'free\'',str(item['order_index'])]))
counts=Counter()
l=[]
for item in data['lessons']:
    counts[item['module']]+=1
    content='Objetivo\n'+item['goal']+'\n\nComprende\n'+item['theory']+'\n\nUn ejemplo\n'+item['case']+'\n\nPractica a tu ritmo\n'+'\n'.join(f'{i+1}. {s}' for i,s in enumerate(item['practice']))+'\n\nReflexión opcional\n'+item['prompt']+'\n\nContenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.'
    src=[data['sources'][s] for s in item['sources']]
    kind='reflection' if item['type']=='reflection' else 'article'
    l.append(line([quote(item['id']),quote(item['module']),quote(item['title']),quote(str(item['minutes'])+' min'),quote(item['type']),quote(kind),'NULL',quote(item['goal']),quote(content),str(counts[item['module']]),js(src),"'published'"]))
header="""BEGIN;

-- Existing lesson identifiers are retained to preserve historical progress.
-- Drafts are only visible to authorized editors; published educational material
-- remains readable. No personal answers or progress records are modified.
ALTER TABLE public.growth_module_lessons
 ADD COLUMN publication_status text NOT NULL DEFAULT 'published' CHECK(publication_status IN ('draft','published')),
 ADD COLUMN source_links jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(source_links)='array' AND jsonb_array_length(source_links)<=12);
ALTER TABLE public.growth_module_lessons ALTER COLUMN publication_status SET DEFAULT 'draft';
ALTER TABLE public.growth_module_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_modules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lectura publica de growth_module_lessons" ON public.growth_module_lessons;
CREATE POLICY lovia_lesson_published_read ON public.growth_module_lessons FOR SELECT TO anon, authenticated USING(publication_status='published');
CREATE POLICY lovia_lesson_editor_read ON public.growth_module_lessons FOR SELECT TO authenticated USING((SELECT public.is_admin()));
CREATE POLICY lovia_lesson_editor_insert ON public.growth_module_lessons FOR INSERT TO authenticated WITH CHECK((SELECT public.is_admin()));
CREATE POLICY lovia_lesson_editor_update ON public.growth_module_lessons FOR UPDATE TO authenticated USING((SELECT public.is_admin())) WITH CHECK((SELECT public.is_admin()));
REVOKE INSERT,UPDATE,DELETE ON public.growth_module_lessons FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.growth_module_lessons TO anon,authenticated;
GRANT INSERT,UPDATE ON public.growth_module_lessons TO authenticated;

-- Original educational material, not a clinical intervention. Remove old
-- unsupported percentages from module cards; no fake claim of efficacy.
INSERT INTO public.growth_modules(id,title,subtitle,icon_name,color,author,duration,benefit,science_basis,key_research,required_tier,order_index) VALUES
"""
middle="""
ON CONFLICT(id) DO UPDATE SET title=excluded.title,subtitle=excluded.subtitle,icon_name=excluded.icon_name,color=excluded.color,author=excluded.author,duration=excluded.duration,benefit=excluded.benefit,science_basis=excluded.science_basis,key_research=excluded.key_research,order_index=excluded.order_index;

INSERT INTO public.growth_module_lessons(id,module_id,title,duration,type,content_type,content_url,description,rich_content,order_index,source_links,publication_status) VALUES
"""
tail="""
ON CONFLICT(id) DO UPDATE SET module_id=excluded.module_id,title=excluded.title,duration=excluded.duration,type=excluded.type,content_type=excluded.content_type,content_url=excluded.content_url,description=excluded.description,rich_content=excluded.rich_content,order_index=excluded.order_index,source_links=excluded.source_links,publication_status=excluded.publication_status;

-- A narrowly scoped admin aggregate. Never return user IDs, diary answers,
-- assessment values, individual progress or OAuth credentials.
CREATE FUNCTION lovia_private.admin_academy_metrics_v1()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin() THEN
   RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501';
 END IF;
 RETURN jsonb_build_object(
   'accounts_total',(SELECT count(*) FROM auth.users WHERE deleted_at IS NULL AND NOT coalesce(is_anonymous,false)),
   'new_accounts_30d',(SELECT count(*) FROM auth.users WHERE deleted_at IS NULL AND NOT coalesce(is_anonymous,false) AND created_at>=now()-interval '30 days'),
   'new_accounts_onboarded_30d',(SELECT count(*) FROM auth.users u JOIN public.profiles p ON p.id=u.id WHERE u.deleted_at IS NULL AND NOT coalesce(u.is_anonymous,false) AND u.created_at>=now()-interval '30 days' AND p.onboarding_completed IS TRUE),
   'accounts_with_access_30d',(SELECT count(*) FROM auth.users WHERE deleted_at IS NULL AND NOT coalesce(is_anonymous,false) AND last_sign_in_at>=now()-interval '30 days'),
   'audit_login_events_30d',(SELECT count(*) FROM auth.audit_log_entries WHERE created_at>=now()-interval '30 days' AND payload->>'action'='login'),
   'consented_analytics_events_30d',(SELECT count(*) FROM public.analytics_events WHERE timestamp>=now()-interval '30 days'),
   'lessons_completed_30d',(SELECT count(*) FROM public.growth_progress WHERE completed IS TRUE AND completed_at>=now()-interval '30 days'),
   'learners_30d',(SELECT count(DISTINCT user_id) FROM public.growth_progress WHERE completed IS TRUE AND completed_at>=now()-interval '30 days')
 );
END;
$$;
CREATE FUNCTION public.admin_academy_metrics_v1()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$ SELECT lovia_private.admin_academy_metrics_v1() $$;
REVOKE ALL ON FUNCTION lovia_private.admin_academy_metrics_v1(),public.admin_academy_metrics_v1() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION lovia_private.admin_academy_metrics_v1(),public.admin_academy_metrics_v1() TO authenticated,service_role;
COMMIT;
"""
migration=next((root/'supabase/migrations').glob('*_academy_editorial_modules.sql'))
migration.write_text(header+',\n'.join(m)+middle+',\n'.join(l)+tail)
