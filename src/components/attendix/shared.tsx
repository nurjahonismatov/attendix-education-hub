import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { STATUSES, attendancePercent, periodStart, schoolDate, type AttStatus } from "@/lib/attendance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { exportExcel, exportPdf } from "@/lib/reports";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useServerFn } from '@tanstack/react-start';
import {RecordEditor,requireSave} from './RecordEditor';
import { dispatchSms } from '@/lib/sms.functions';

export const statusColor: Record<AttStatus, string> = {
  present: "bg-status-present text-primary-foreground", absent: "bg-destructive text-destructive-foreground", late: "bg-status-late text-foreground",
  excused: "bg-status-excused text-primary-foreground", left_early: "bg-status-early text-primary-foreground",
};

export function useInstData(instId: string) {
  const groups = useQuery({ queryKey: ["groups", instId], queryFn: async () => { const r=await supabase.from("groups").select("*").eq("institution_id", instId).order("name"); if(r.error) throw r.error; return r.data; } });
  const subjects = useQuery({ queryKey: ["subjects", instId], queryFn: async () => {const r=await supabase.from("subjects").select("*").eq("institution_id", instId).order("name");if(r.error)throw r.error;return r.data;} });
  const students = useQuery({ queryKey: ["students", instId], queryFn: async () => {const r=await supabase.from("students").select("*").eq("institution_id", instId).order("full_name");if(r.error)throw r.error;return r.data;} });
  return { groups: groups.data ?? [], subjects: subjects.data ?? [], students: students.data ?? [] };
}

export function Card({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="min-w-0 border-t bg-card py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="truncate font-semibold">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export function AttendanceMarker({ instId }: { instId: string }) {
  const dispatch = useServerFn(dispatchSms);
  const { t } = useI18n();
  const qc = useQueryClient();
  const { groups, subjects, students } = useInstData(instId);
  const [groupId, setGroupId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [date, setDate] = useState(() => schoolDate());
  const [marks, setMarks] = useState<Record<string, AttStatus>>({});
  const [saving, setSaving] = useState(false);
  const roster = students.filter((s) => s.group_id === groupId);

  async function confirm(): Promise<void> {
    if (!groupId || !subjectId) return;
    setSaving(true);
    try {
    const {error} = await supabase.rpc('confirm_attendance',{_inst:instId,_group:groupId,_subject:subjectId,_date:date,_marks:marks});
    if(error) { toast.error(error.message); return; }
    toast.success('Davomat saqlandi');
    setMarks({});
    void qc.invalidateQueries();
    try { const result=await dispatch({data:{institutionId:instId}}); if(result.demo)toast.info(`SMS DEMO: ${result.demo}`); if(result.failed)toast.error('SMS yuborilmadi — jurnalni tekshiring'); } catch { toast.error('Davomat saqlandi; SMS jurnaldagi navbatda qoldi'); }
    } catch(error) { toast.error(error instanceof Error ? error.message : 'Davomat saqlanmadi'); } finally { setSaving(false); }
  }

  return (
    <Card title={`${t("attendance")} — yangi dars`}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Select value={groupId} onValueChange={id=>{setGroupId(id);setMarks({});}}><SelectTrigger><SelectValue placeholder={t("groups")} /></SelectTrigger><SelectContent>{groups.map((g) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent></Select>
        <Select value={subjectId} onValueChange={setSubjectId}><SelectTrigger><SelectValue placeholder={t("subjects")} /></SelectTrigger><SelectContent>{subjects.map((g) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent></Select>
        <Input aria-label="Davomat sanasi" type="date" max={schoolDate()} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      {groupId && (
        <div className="mt-4 divide-y rounded-lg border">
          {roster.length === 0 && <p className="p-4 text-sm text-muted-foreground">Guruhda o‘quvchi yo‘q</p>}
          {roster.map((s) => {
            const cur = marks[s.id] ?? "present";
            return (
              <div key={s.id} className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <span className="min-w-0 truncate font-medium">{s.full_name}</span>
                <div className="flex flex-wrap gap-1">
                  {STATUSES.map((st) => (
                    <Button size="sm" variant="ghost" key={st} onClick={() => setMarks((m) => ({ ...m, [s.id]: st }))} className={`rounded-md px-2 py-1 text-xs ${cur === st ? statusColor[st] : "bg-muted text-muted-foreground"}`}>{t(st)}</Button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Button className="mt-4" disabled={!groupId || !subjectId || roster.length === 0 || saving} onClick={confirm}>Tasdiqlash</Button>
    </Card>
  );
}

type Period = "day" | "week" | "month" | "year";
export function StatsPanel({ instId, studentIds }: { instId: string; studentIds?: string[] }) {
  const { t } = useI18n();
  const [period, setPeriod] = useState<Period>("month");
  const { students, groups } = useInstData(instId);
  const from = periodStart(period);
  const att = useQuery({
    queryKey: ["att", instId, from, studentIds?.join(",")],
    queryFn: async () => {
      let q = supabase.from("attendance").select("status, student_id, lessons!inner(lesson_date, subject_id, completed)").eq("institution_id", instId).gte("lessons.lesson_date", from).lte("lessons.lesson_date", schoolDate()).eq("lessons.completed",true);
      if (studentIds) q = q.in("student_id", studentIds);
      const result=await q;if(result.error)throw result.error;return result.data;
    },
  });
  const rows = att.data ?? [];
  const overall = attendancePercent(rows.map((r) => r.status));
  const visible = studentIds ? students.filter((s) => studentIds.includes(s.id)) : students;
  const perStudent = visible.map((s) => {
    const st = rows.filter((r) => r.student_id === s.id).map((r) => r.status);
    return { s, pct: attendancePercent(st), counts: STATUSES.map((x) => st.filter((y) => y === x).length) };
  });
  const perGroup = groups.map((g) => ({ name: g.name, pct: attendancePercent(rows.filter((r) => students.find((s) => s.id === r.student_id)?.group_id === g.id).map((r) => r.status)) ?? 0 }));

  return (
    <Card title={t("stats")} action={
      <div className="flex flex-wrap gap-2">
        <Select value={period} onValueChange={(v) => setPeriod(v as Period)}><SelectTrigger className="w-32"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="day">{t("day")}</SelectItem><SelectItem value="week">{t("week")}</SelectItem><SelectItem value="month">{t("month")}</SelectItem><SelectItem value="year">{t("year")}</SelectItem></SelectContent></Select>
        <Button variant="outline" size="sm" onClick={() => exportExcel(`attendix-${period}`, [["Name", "%", ...STATUSES], ...perStudent.map((p) => [p.s.full_name, p.pct ?? "-", ...p.counts])])}>{t("exportExcel")}</Button>
        <Button variant="outline" size="sm" onClick={() => exportPdf(`attendix-${period}`, [["Name", "%", ...STATUSES], ...perStudent.map((p) => [p.s.full_name, p.pct ?? "-", ...p.counts])])}>{t("print")}</Button>
      </div>
    }>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Umumiy davomat" value={overall === null ? "—" : `${overall}%`} />
        <Stat label="Belgilangan" value={String(rows.length)} />
        <Stat label={t("absent")} value={String(rows.filter((r) => r.status === "absent").length)} />
      </div>
      {!studentIds && perGroup.length > 0 && (
        <div className="mt-6 h-56"><ResponsiveContainer><BarChart data={perGroup}><XAxis dataKey="name" fontSize={12} /><YAxis domain={[0, 100]} fontSize={12} /><Tooltip /><Bar dataKey="pct" fill="var(--color-primary)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      )}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground"><tr><th className="py-2">{t("name")}</th><th>%</th>{STATUSES.map((s) => <th key={s}>{t(s)}</th>)}</tr></thead>
          <tbody>{perStudent.map((p) => <tr key={p.s.id} className="border-t"><td className="py-2">{p.s.full_name}</td><td className="font-semibold">{p.pct ?? "—"}</td>{p.counts.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </Card>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-muted p-4"><div className="text-xs text-muted-foreground">{label}</div><div className="mt-1 text-2xl font-bold">{value}</div></div>;
}

export function GradeEntry({ instId }: { instId: string }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { students, subjects } = useInstData(instId);
  const grades = useQuery({queryKey:['grades',instId],queryFn:async()=>{const r=await supabase.from('grades').select('*,students(full_name),subjects(name)').eq('institution_id',instId).order('grade_date',{ascending:false}).limit(100);if(r.error)throw r.error;return r.data;}});
  const [sid, setSid] = useState(""); const [sub, setSub] = useState(""); const [val, setVal] = useState("5"); const [note, setNote] = useState("");
  async function save(): Promise<void> {
    const { error } = await supabase.from("grades").insert({ institution_id: instId, student_id: sid, subject_id: sub || null, value: Number(val), note: note || null });
    if (error) return void toast.error(error.message);
    toast.success("Baho qo‘yildi"); setNote(""); void qc.invalidateQueries({ queryKey: ["grades"] });
  }
  return (
    <Card title={`${t("grades")} / uy vazifasi`}>
      <div className="grid gap-3 sm:grid-cols-4">
        <Select value={sid} onValueChange={setSid}><SelectTrigger><SelectValue placeholder={t("students")} /></SelectTrigger><SelectContent>{students.map((s) => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}</SelectContent></Select>
        <Select value={sub} onValueChange={setSub}><SelectTrigger><SelectValue placeholder={t("subjects")} /></SelectTrigger><SelectContent>{subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select>
        <Select value={val} onValueChange={setVal}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["5", "4", "3", "2", "1"].map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select>
        <Input placeholder="Izoh / vazifa" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <Button className="mt-3" disabled={!sid} onClick={save}>{t("save")}</Button>
      <ul className="mt-4 divide-y">{grades.data?.map(g=><li className="flex flex-wrap items-center gap-3 py-2" key={g.id}><span>{g.students?.full_name} · {g.subjects?.name} · {g.value} · {g.note}</span><RecordEditor title={`${g.students?.full_name} — baho`} fields={[{key:'value',label:t('grades'),value:String(g.value),type:'number',required:true},{key:'note',label:'Izoh',value:g.note??''}]} onSave={v=>requireSave(supabase.from('grades').update({value:Number(v['value']),note:v['note']||null}).eq('id',g.id),()=>qc.invalidateQueries())}/><Button variant="ghost" size="sm" onClick={async()=>{try{await requireSave(supabase.from('grades').delete().eq('id',g.id),()=>qc.invalidateQueries());}catch(e){toast.error(String(e));}}}>✕</Button></li>)}</ul>
    </Card>
  );
}
