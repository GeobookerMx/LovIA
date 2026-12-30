import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { parseAcademySources, safeAcademyUrl } from '../../lib/academyContent'
import type { AcademySource } from '../../lib/academyContent'

type Module = { id: string; title: string }
type Lesson = {
  id: string; module_id: string; title: string; duration: string; type: string;
  content_type: string; content_url: string|null; description: string; rich_content: string;
  order_index: number; source_links: unknown; publication_status: 'published'|'draft';
}
type Form = Omit<Lesson, 'id'|'source_links'> & { id?:string; sourceText:string }
const field = { width:'100%', padding:10, borderRadius:8, border:'1px solid var(--border-default)', background:'var(--bg-card)', color:'var(--text-primary)' }
const label = { display:'grid', gap:4, fontSize:'var(--fs-sm)' }
const newForm = (id:string, order:number): Form => ({
  module_id:id,title:'',duration:'8 min',type:'theory',content_type:'article',content_url:null,
  description:'',rich_content:'',order_index:order,publication_status:'draft',sourceText:''
})

function parseSourceInput(text:string): AcademySource[] {
  const lines=text.split('\n').map(line=>line.trim()).filter(Boolean)
  if(lines.length>12) throw new Error('Hasta 12 fuentes por lección.')
  return lines.map(line=>{
    const divider=line.indexOf('|')
    const label=line.slice(0,divider).trim(), href=safeAcademyUrl(line.slice(divider+1).trim())
    if(divider<=0 || !label || label.length>240 || !href) throw new Error('Cada fuente necesita un título y URL HTTPS, separados por |.')
    return {label,url:href}
  })
}

export default function AcademyEditor() {
  const [modules,setModules]=useState<Module[]>([])
  const [lessons,setLessons]=useState<Lesson[]>([])
  const [metrics,setMetrics]=useState<Record<string,number>|null>(null)
  const [selected,setSelected]=useState('')
  const [form,setForm]=useState<Form|null>(null)
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  async function refresh(){
    setLoading(true);setError('')
    try{
      const [m,l,stats]=await Promise.all([
        supabase.from('growth_modules').select('id,title').order('order_index'),
        supabase.from('growth_module_lessons').select('*').order('order_index'),
        supabase.rpc('admin_academy_metrics_v1'),
      ])
      if(m.error) throw m.error
      if(l.error) throw l.error
      const next=(m.data??[]) as Module[]
      setModules(next);setLessons((l.data??[]) as Lesson[])
      setMetrics(stats.error?null:stats.data as Record<string,number>)
      setSelected(old=>next.some(x=>x.id===old)?old:(next[0]?.id||''))
    }catch(e){setError(e instanceof Error?e.message:'No se pudo cargar la Academia.')}
    finally{setLoading(false)}
  }
  useEffect(()=>{void refresh()},[])
  const current=lessons.filter(x=>x.module_id===selected)
  const change=<K extends keyof Form>(key:K,value:Form[K])=>setForm(old=>old?{...old,[key]:value}:old)
  function edit(lesson:Lesson){
    setMessage('');setError('')
    const {source_links,...f}=lesson
    setForm({...f,sourceText:parseAcademySources(source_links).map(x=>x.label+' | '+x.url).join('\n')})
  }
  async function save(event:React.FormEvent){
    event.preventDefault()
    if(!form)return
    setBusy(true);setError('');setMessage('')
    try{
      const sources=parseSourceInput(form.sourceText)
      const contentURL=form.content_url?.trim()?safeAcademyUrl(form.content_url):null
      if(form.content_url?.trim()&&!contentURL)throw new Error('El recurso multimedia debe usar HTTPS.')
      if(!form.title.trim()||!form.description.trim()||!form.rich_content.trim())throw new Error('Completa título, objetivo y contenido.')
      if(form.publication_status==='published' && (!sources.length || form.rich_content.trim().length<150))throw new Error('Para publicar, añade fuentes y contenido educativo suficiente (mínimo 150 caracteres).')
      const {id}=form
      const values={module_id:form.module_id,title:form.title.trim(),duration:form.duration,type:form.type,content_type:form.content_type,description:form.description.trim(),rich_content:form.rich_content.trim(),order_index:form.order_index,publication_status:form.publication_status,content_url:contentURL,source_links:sources}
      const query=id?supabase.from('growth_module_lessons').update(values).eq('id',id):supabase.from('growth_module_lessons').insert({...values,id:form.module_id+'-'+crypto.randomUUID()})
      const {data,error:saveError}=await query.select('id').single()
      if(saveError||!data)throw saveError||new Error('No se confirmó el guardado.')
      setForm(null);setMessage('Lección guardada.');await refresh()
    }catch(e){setError(e instanceof Error?e.message:'No se pudo guardar; revisa tus permisos y conexión.')}
    finally{setBusy(false)}
  }
  async function unpublish(row:Lesson){
    setBusy(true);setError('')
    try{
      const {data,error:writeError}=await supabase.from('growth_module_lessons').update({publication_status:'draft'}).eq('id',row.id).select('id').single()
      if(writeError||!data)throw writeError||new Error('No se confirmó la pausa.')
      setMessage('Lección devuelta a borrador. El avance histórico se conserva.');await refresh()
    }catch(e){setError(e instanceof Error?e.message:'No se pudo actualizar.')}
    finally{setBusy(false)}
  }
  return <section className="admin-section glass">
    <div className="admin-section__header"><h2>Academia LovIA · Editor de lecciones</h2></div>
    <p>Administra contenido educativo, prácticas y fuentes. Los borradores no aparecen a usuarios; no se eliminan avances históricos. Revisa la exactitud y los límites de cada lección antes de publicarla.</p>
    <div className="admin-kpi-grid">
      {[['Cuentas totales','accounts_total'],['Altas 30 días','new_accounts_30d'],['Nuevas con onboarding','new_accounts_onboarded_30d'],['Cuentas con acceso 30 días','accounts_with_access_30d'],['Logins auditados 30 días','audit_login_events_30d'],['Eventos con analítica voluntaria 30 días','consented_analytics_events_30d'],['Lecciones completadas 30 días','lessons_completed_30d'],['Cuentas con avance 30 días','learners_30d']].map(([name,key])=><div className="admin-kpi glass" key={key}><div className="admin-kpi__data"><span className="admin-kpi__label">{name}</span><span className="admin-kpi__value">{metrics?.[key] == null ? '—' : Number(metrics[key]).toLocaleString('es-MX')}</span></div></div>)}
    </div>
    <p>Los accesos de cuentas y los eventos auditados son medidas distintas. La analítica voluntaria no representa todo el tráfico ni incluye diarios o respuestas.</p>
    <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'end'}}>
      <label style={{...label,flex:'1 1 220px'}}>Módulo
        <select style={field} value={selected} disabled={!!form||loading} onChange={e=>setSelected(e.target.value)}>
          {modules.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
      </label>
      <button className="admin-btn admin-btn--primary" disabled={!selected||busy||!!form||loading} onClick={()=>{setForm(newForm(selected,Math.max(0,...current.map(x=>x.order_index))+1));setError('');setMessage('')}}>Nueva lección</button>
      <button className="admin-btn" disabled={busy||loading} onClick={()=>void refresh()}>Actualizar</button>
    </div>
    {error&&<p role="alert" style={{color:'var(--danger)'}}>{error}</p>}
    {message&&<p role="status">{message}</p>}
    {form&&<form onSubmit={save} className="glass" style={{padding:16,display:'grid',gap:12}} aria-label="Editor de lección">
      <h3>{form.id?'Editar lección':'Nuevo borrador'}</h3>
      <label style={label}>Título<input required maxLength={160} style={field} value={form.title} onChange={e=>change('title',e.target.value)}/></label>
      <label style={label}>Objetivo breve<textarea required maxLength={500} style={field} value={form.description} onChange={e=>change('description',e.target.value)}/></label>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:8}}>
        <label style={label}>Duración estimada<input required maxLength={20} style={field} value={form.duration} onChange={e=>change('duration',e.target.value)}/></label>
        <label style={label}>Orden<input type="number" required min={1} max={999} style={field} value={form.order_index} onChange={e=>change('order_index',Number(e.target.value))}/></label>
        <label style={label}>Tipo<select style={field} value={form.type} onChange={e=>change('type',e.target.value)}><option value="theory">Teoría</option><option value="exercise">Ejercicio</option><option value="reflection">Reflexión</option></select></label>
        <label style={label}>Formato<select style={field} value={form.content_type} onChange={e=>change('content_type',e.target.value)}><option value="article">Lectura</option><option value="reflection">Reflexión opcional</option><option value="video">Video externo</option><option value="audio">Audio externo</option></select></label>
      </div>
      <label style={label}>Contenido y práctica guiada<textarea required maxLength={16000} rows={12} style={field} value={form.rich_content} onChange={e=>change('rich_content',e.target.value)}/></label>
      <label style={label}>Enlace multimedia opcional (HTTPS)<input type="url" style={field} value={form.content_url||''} onChange={e=>change('content_url',e.target.value||null)}/></label>
      <label style={label}>Fuentes: una por línea, título | URL<textarea maxLength={12000} rows={4} style={field} value={form.sourceText} onChange={e=>change('sourceText',e.target.value)} placeholder="Autor y título | https://doi.org/…"/></label>
      <details><summary>Vista previa de lectura</summary><h4>{form.title}</h4><p>{form.description}</p><p style={{whiteSpace:'pre-wrap'}}>{form.rich_content}</p></details>
      <label style={label}>Estado<select style={field} value={form.publication_status} onChange={e=>change('publication_status',e.target.value==='published'?'published':'draft')}><option value="draft">Borrador</option><option value="published">Publicada</option></select></label>
      <p>Al guardar como publicada, la lección estará disponible inmediatamente. No incluye información clínica personal.</p>
      <div style={{display:'flex',gap:8}}><button className="admin-btn admin-btn--primary" disabled={busy}>{busy?'Guardando…':'Guardar lección'}</button><button type="button" className="admin-btn" disabled={busy} onClick={()=>setForm(null)}>Cancelar</button></div>
    </form>}
    {loading?<p>Consultando…</p>:<p>{current.filter(x=>x.publication_status==='published').length} publicadas · {current.filter(x=>x.publication_status==='draft').length} borradores</p>}
    <div style={{display:'grid',gap:8}}>
      {current.map(row=><article key={row.id} className="glass" style={{padding:12,display:'flex',flexWrap:'wrap',justifyContent:'space-between',gap:12}}>
        <div><strong>{row.order_index}. {row.title}</strong><p>{row.duration} · {row.publication_status==='published'?'Publicada':'Borrador'} · {parseAcademySources(row.source_links).length} fuentes</p></div>
        <div style={{display:'flex',gap:6}}><button className="admin-btn" disabled={busy||!!form} onClick={()=>edit(row)}>Editar / publicar</button>{row.publication_status==='published'&&<button className="admin-btn" disabled={busy||!!form} onClick={()=>void unpublish(row)}>Volver a borrador</button>}</div>
      </article>)}
    </div>
  </section>
}
