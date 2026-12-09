import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useI18n } from '@/lib/i18n';

export type EditorField = { key: string; label: string; value: string; type?: string; required?: boolean; options?: { value: string; label: string }[] };
export function RecordEditor({ title, fields, onSave }: { title: string; fields: EditorField[]; onSave: (values: Record<string,string>) => Promise<void> }) {
  const [open,setOpen]=useState(false); const [busy,setBusy]=useState(false); const [values,setValues]=useState<Record<string,string>>({}); const {t}=useI18n();
  return <Dialog open={open} onOpenChange={value=>{setOpen(value);if(value)setValues(Object.fromEntries(fields.map(f=>[f.key,f.value])));}}><DialogTrigger asChild><Button variant="ghost" size="icon" aria-label={title} title={title}><Pencil className="size-4"/></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader><form className="space-y-4" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await onSave(values);setOpen(false);toast.success(t('save'));}catch(error){toast.error(error instanceof Error?error.message:String(error));}finally{setBusy(false);}}}>{fields.map(f=><div key={f.key} className="space-y-2"><Label htmlFor={`edit-${f.key}`}>{f.label}</Label>{f.options?<select id={`edit-${f.key}`} className="h-10 w-full rounded-md border bg-background px-3" required={f.required} value={values[f.key]??''} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))}>{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:<Input id={`edit-${f.key}`} required={f.required} type={f.type??'text'} value={values[f.key]??''} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))}/>}</div>)}<Button disabled={busy} type="submit">{busy?'…':t('save')}</Button></form></DialogContent></Dialog>;
}

export async function requireSave(result: PromiseLike<{error:{message:string}|null}>, refresh:()=>Promise<unknown>) {const r=await result;if(r.error)throw new Error(r.error.message);await refresh();}