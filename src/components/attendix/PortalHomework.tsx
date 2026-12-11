import { useState } from 'react';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Card } from './shared';
export function PortalHomework({instId,student}:{instId:string;student:boolean}) {
 const {user}=useAuth();const qc=useQueryClient();const [answers,setAnswers]=useState<Record<string,string>>({});
 const tasks=useQuery({queryKey:['portal-homework',instId],queryFn:async()=>{const r=await supabase.from('homework').select('*,subjects(name)').eq('institution_id',instId).order('due_date');if(r.error)throw r.error;return r.data;}});
 const children=useQuery({queryKey:['students',instId],queryFn:async()=>{const r=await supabase.from('students').select('*').eq('institution_id',instId);if(r.error)throw r.error;return r.data;}});
 const submissions=useQuery({queryKey:['portal-submissions',instId,children.data?.map(s=>s.id).join(',')],enabled:!!children.data?.length,queryFn:async()=>{const r=await supabase.from('homework_submissions').select('*,homework!inner(institution_id),students(full_name)').eq('homework.institution_id',instId).in('student_id',children.data?.map(s=>s.id)??[]).order('submitted_at',{ascending:false}).limit(100);if(r.error)throw r.error;return r.data;}});
 return <Card title="Uy vazifalari">{tasks.data?.map(h=><article key={h.id} className="border-t py-4"><div className="flex justify-between gap-3"><h3 className="font-semibold">{h.title} · {h.subjects?.name}</h3><time className="text-sm text-muted-foreground">{h.due_date}</time></div><p className="my-3 whitespace-pre-wrap text-sm">{h.description}</p>{submissions.data?.filter(s=>s.homework_id===h.id).map(s=><p key={s.id} className="my-2 border-l-2 border-primary pl-3 text-sm">{s.students?.full_name}: {s.answer}</p>)}{student&&<form onSubmit={async e=>{e.preventDefault();const linked=children.data?.find(s=>s.user_id===user?.id&&s.group_id===h.group_id);if(!linked)return;const r=await supabase.from('homework_submissions').upsert({homework_id:h.id,student_id:linked.id,answer:(answers[h.id]??'').trim()},{onConflict:'homework_id,student_id'});if(r.error)toast.error(r.error.message);else{toast.success('Vazifa topshirildi');await qc.invalidateQueries();}}}><Textarea aria-label={`${h.title} javob`} required value={answers[h.id]??''} onChange={e=>setAnswers(a=>({...a,[h.id]:e.target.value}))}/><Button className="mt-2" disabled={!(answers[h.id]??'').trim()}>Topshirish</Button></form>}</article>)}</Card>;
}