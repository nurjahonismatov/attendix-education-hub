import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {SchoolReports} from './SchoolReports';
import {StudentManager} from "./StudentManager";
import {AttendanceHistory} from "./AttendanceHistory";
import {RecordEditor,requireSave} from "./RecordEditor";
import { SchoolTools } from "./SchoolTools";
import { QrAttendance } from "./QrAttendance";
import { SmsSettings } from "./SmsSettings";
import { AttendanceMarker, Card, GradeEntry, StatsPanel, useInstData } from "./shared";

export function DirectorView({ instId, instName, joinCode }: { instId: string; instName: string; joinCode: string }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { groups, subjects, students } = useInstData(instId);
  const [parentStudent,setParentStudent] = useState(""); const [parentUser,setParentUser] = useState("");
  const [gName, setGName] = useState(""); const [subName, setSubName] = useState("");
  const [pStudent, setPStudent] = useState(""); const [pMonth, setPMonth] = useState(""); const [pAmount, setPAmount] = useState("");
  const inv = () => qc.invalidateQueries();
  const members = useQuery({ queryKey: ["members", instId], queryFn: async () => { const r=await supabase.from("members").select("*").eq("institution_id", instId); if(r.error)throw r.error; return r.data; } });
  const sms = useQuery({ queryKey: ["sms", instId], queryFn: async () => { const r=await supabase.from("sms_logs").select("*").eq("institution_id", instId).order("created_at", { ascending: false }).limit(100); if(r.error)throw r.error; return r.data; } });
  const audit = useQuery({ queryKey: ["audit", instId], queryFn: async () => { const r=await supabase.from("audit_logs").select("*").eq("institution_id", instId).order("created_at", { ascending: false }).limit(100); if(r.error)throw r.error; return r.data; } });
  const links = useQuery({queryKey:['parent-links',instId],queryFn:async()=>{const r=await supabase.from('parent_links').select('*,students!inner(full_name,institution_id)').eq('students.institution_id',instId).limit(1000);if(r.error)throw r.error;return r.data;}});
  const subscription = useQuery({queryKey:['subscription',instId],queryFn:async()=>{const r=await supabase.from('subscriptions').select('*').eq('institution_id',instId).single();if(r.error)throw r.error;return r.data;}});
  const payments = useQuery({ queryKey: ["payments", instId], queryFn: async () => { const r=await supabase.from("payments").select("*").eq("institution_id", instId).order("created_at", { ascending: false }); if(r.error)throw r.error; return r.data; } });

  async function run(p: PromiseLike<{ error: { message: string } | null }>, ok: string): Promise<void> {
    const { error } = await p;
    if (error) return void toast.error(error.message);
    toast.success(ok); await inv();
  }
  const name = (id: string | null) => students.find((s) => s.id === id)?.full_name ?? "—";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><h1 className="truncate text-2xl font-bold">{instName}</h1><RecordEditor title="Muassasani tahrirlash" fields={[{key:"name",label:t("name"),value:instName,required:true}]} onSave={v=>requireSave(supabase.from("institutions").update({name:v["name"]??instName}).eq("id",instId),inv)}/></div>
        <div className="rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">Qo‘shilish kodi: <b>{joinCode}</b></div>
      </div>
      <Tabs defaultValue="stats">
        <TabsList className="flex h-auto flex-wrap">
          {(["stats", "attendance", "students", "groups", "finance", "members", "sms", "audit"] as const).map((k) => <TabsTrigger key={k} value={k}>{t(k)}</TabsTrigger>)}
          <TabsTrigger value="tools">{t("tools")}</TabsTrigger><TabsTrigger value="reports">{t("reports")}</TabsTrigger><TabsTrigger value="subscription">{t("subscription")}</TabsTrigger>
        </TabsList>
        <TabsContent value="stats"><StatsPanel instId={instId} /></TabsContent>
        <TabsContent value="attendance" className="space-y-6"><AttendanceMarker instId={instId} /><AttendanceHistory instId={instId} editable/><QrAttendance instId={instId}/><GradeEntry instId={instId} /></TabsContent>
        <TabsContent value="reports"><SchoolReports instId={instId}/></TabsContent><TabsContent value="subscription"><Card title={t("subscription")}><p>{subscription.data?.plan} · {subscription.data?.status} · {subscription.data?.expires_at?.slice(0,10)??"—"}</p></Card></TabsContent>
        <TabsContent value="tools"><SchoolTools instId={instId}/></TabsContent>
        <TabsContent value="students">
          <StudentManager instId={instId}/><Card title="Ota-ona tasdig‘i">
            <div className="mt-5 grid gap-2 sm:grid-cols-3"><Select value={parentStudent} onValueChange={setParentStudent}><SelectTrigger><SelectValue placeholder="Farzand"/></SelectTrigger><SelectContent>{students.map(s=><SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}</SelectContent></Select><Select value={parentUser} onValueChange={setParentUser}><SelectTrigger><SelectValue placeholder="Ota-ona"/></SelectTrigger><SelectContent>{members.data?.filter(m=>m.role==='parent'&&m.approved).map(m=><SelectItem key={m.id} value={m.user_id}>{m.full_name}</SelectItem>)}</SelectContent></Select><Button disabled={!parentStudent||!parentUser} onClick={()=>run(supabase.rpc('director_link_parent',{_student:parentStudent,_parent:parentUser}),'Ota-ona tasdiqlandi')}>Telefonni tekshirdim — bog‘lash</Button></div>
            <ul className="mt-4 divide-y">{links.data?.map(link=><li key={link.id} className="flex flex-wrap items-center justify-between gap-3 py-2"><span>{link.students.full_name} · {members.data?.find(m=>m.user_id===link.parent_user_id)?.full_name}</span><Button variant="outline" onClick={()=>run(supabase.rpc('revoke_parent_link',{_student:link.student_id,_parent:link.parent_user_id}),'Bog‘lanish bekor qilindi')}>Bog‘lanishni bekor qilish</Button></li>)}</ul>
          </Card>
        </TabsContent>
        <TabsContent value="groups" className="grid gap-6 md:grid-cols-2">
          <Card title={t("groups")}>
            <div className="flex gap-2"><Input value={gName} onChange={(e) => setGName(e.target.value)} /><Button disabled={!gName} onClick={() => run(supabase.from("groups").insert({ institution_id: instId, name: gName }), "OK").then(() => setGName(""))}>{t("add")}</Button></div>
            <ul className="mt-3 space-y-1 text-sm">{groups.map((g) => <li key={g.id} className="rounded bg-muted px-3 py-2">{g.name} · {students.filter((s) => s.group_id === g.id).length}<RecordEditor title={`${g.name} tahrirlash`} fields={[{key:'name',label:t('name'),value:g.name,required:true}]} onSave={v=>requireSave(supabase.from('groups').update({name:v['name']??g.name}).eq('id',g.id),inv)}/><Button variant="ghost" size="sm" onClick={()=>{if(window.confirm(`${g.name} — o‘chirish?`))void run(supabase.from('groups').delete().eq('id',g.id),'O‘chirildi');}}>✕</Button></li>)}</ul>
          </Card>
          <Card title={t("subjects")}>
            <div className="flex gap-2"><Input value={subName} onChange={(e) => setSubName(e.target.value)} /><Button disabled={!subName} onClick={() => run(supabase.from("subjects").insert({ institution_id: instId, name: subName }), "OK").then(() => setSubName(""))}>{t("add")}</Button></div>
            <ul className="mt-3 space-y-1 text-sm">{subjects.map((g) => <li key={g.id} className="rounded bg-muted px-3 py-2">{g.name}<RecordEditor title={`${g.name} tahrirlash`} fields={[{key:'name',label:t('name'),value:g.name,required:true}]} onSave={v=>requireSave(supabase.from('subjects').update({name:v['name']??g.name}).eq('id',g.id),inv)}/><Button variant="ghost" size="sm" onClick={()=>{if(window.confirm(`${g.name} — o‘chirish?`))void run(supabase.from('subjects').delete().eq('id',g.id),'O‘chirildi');}}>✕</Button></li>)}</ul>
          </Card>
        </TabsContent>
        <TabsContent value="finance">
          <Card title={t("finance")}>
            <div className="grid gap-2 sm:grid-cols-4">
              <Select value={pStudent} onValueChange={setPStudent}><SelectTrigger><SelectValue placeholder={t("students")} /></SelectTrigger><SelectContent>{students.map((s) => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}</SelectContent></Select>
              <Input type="month" value={pMonth} onChange={(e) => setPMonth(e.target.value)} />
              <Input type="number" placeholder="Summa" value={pAmount} onChange={(e) => setPAmount(e.target.value)} />
              <Button disabled={!pStudent || !pMonth} onClick={() => run(supabase.from("payments").insert({ institution_id: instId, student_id: pStudent, month: pMonth, amount: Number(pAmount) || 0 }), "OK")}>{t("add")}</Button>
            </div>
            <table className="mt-4 w-full text-sm"><tbody>{(payments.data ?? []).map((p) => <tr key={p.id} className="border-t"><td className="py-2">{name(p.student_id)}</td><td>{p.month}</td><td>{Number(p.amount).toLocaleString()}</td><td><Button size="sm" variant={p.paid ? "default" : "outline"} onClick={() => run(supabase.from("payments").update({ paid: !p.paid }).eq("id", p.id), "OK")}>{p.paid ? t("paid") : t("unpaid")}</Button><RecordEditor title={`${name(p.student_id)} to‘lov`} fields={[{key:'amount',label:'Summa',value:String(p.amount),type:'number',required:true},{key:'month',label:'Oy',value:p.month,type:'month',required:true}]} onSave={v=>requireSave(supabase.from('payments').update({amount:Number(v['amount']),month:v['month']??p.month}).eq('id',p.id),inv)}/><Button variant="ghost" size="sm" onClick={()=>run(supabase.from('payments').delete().eq('id',p.id),'O‘chirildi')}>✕</Button></td></tr>)}</tbody></table>
          </Card>
        </TabsContent>
        <TabsContent value="members">
          <Card title={t("members")}>
            <table className="w-full text-sm"><tbody>{(members.data ?? []).map((m) => <tr key={m.id} className="border-t"><td className="py-2">{m.full_name}<RecordEditor title={`${m.full_name} — tahrirlash`} fields={[{key:'name',label:t('name'),value:m.full_name,required:true},{key:'phone',label:'Telefon',value:m.phone??'',type:'tel'}]} onSave={v=>requireSave(supabase.from('members').update({full_name:v['name']??m.full_name,phone:v['phone']||null}).eq('id',m.id),inv)}/></td><td>{m.role}</td><td>{!m.approved&&<Button size="sm" onClick={()=>run(supabase.from("members").update({approved:true}).eq("id",m.id),"Tasdiqlandi")}>{t("approve")}</Button>}</td><td>{m.phone ?? ""}</td><td>{m.role !== "director" && <Button size="sm" variant="ghost" onClick={() => run(supabase.from("members").delete().eq("id", m.id), "O‘chirildi")}>✕</Button>}</td></tr>)}</tbody></table>
          </Card>
        </TabsContent>
        <TabsContent value="sms">
          <SmsSettings instId={instId}/><Card title="SMS jurnali">
            <table className="w-full text-sm"><tbody>{(sms.data ?? []).map((m) => <tr key={m.id} className="border-t align-top"><td className="py-2 pr-2">{new Date(m.created_at).toLocaleString()}</td><td className="pr-2">{m.phone ?? "—"}</td><td className="pr-2">{m.message}</td><td><span className="rounded bg-muted px-2 py-0.5 text-xs">{m.status}</span></td></tr>)}</tbody></table>
          </Card>
        </TabsContent>
        <TabsContent value="audit">
          <Card title={t("audit")}>
            <ul className="space-y-1 text-sm">{(audit.data ?? []).map((a) => <li key={a.id} className="border-t py-2">{new Date(a.created_at).toLocaleString()} — <b>{a.action}</b></li>)}</ul>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
