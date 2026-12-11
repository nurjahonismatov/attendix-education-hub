import {SchoolReports} from './SchoolReports';
import {PortalHomework} from "./PortalHomework";
import {AttendanceHistory} from "./AttendanceHistory";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, StatsPanel, statusColor } from "./shared";

export function PortalView({ instId, role }: { instId: string; role: string }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [code, setCode] = useState(""); const [phone, setPhone] = useState("");
  const kids = useQuery({ queryKey: ["students", instId], queryFn: async () => { const r=await supabase.from("students").select("*").eq("institution_id", instId); if(r.error)throw r.error; return r.data; } });
  const ids = (kids.data ?? []).map((k) => k.id);
  const history = useQuery({ queryKey: ["history", ids.join(",")], enabled: ids.length > 0, queryFn: async () => { const r=await supabase.from("attendance").select("id, status, student_id, lessons(lesson_date, subjects(name))").in("student_id", ids).order("marked_at", { ascending: false }).limit(60); if(r.error)throw r.error; return r.data; } });
  const grades = useQuery({ queryKey: ["grades", ids.join(",")], enabled: ids.length > 0, queryFn: async () => { const r=await supabase.from("grades").select("*, subjects(name)").in("student_id", ids).order("grade_date", { ascending: false }); if(r.error)throw r.error; return r.data; } });
  const pays = useQuery({ queryKey: ["payments", ids.join(",")], enabled: ids.length > 0, queryFn: async () => { const r=await supabase.from("payments").select("*").in("student_id", ids); if(r.error)throw r.error; return r.data; } });

  async function link(): Promise<void> {
    const { error } = await supabase.rpc("link_student", { _code: code, _phone: phone });
    if (error) return void toast.error(error.message);
    toast.success("Bog‘landi"); await qc.invalidateQueries();
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{role === "parent" ? t("parentPanel") : t("studentPanel")}</h1>
      <Card title={role === "parent" ? "Farzandni bog‘lash" : "Profilni bog‘lash"}>
        <div className="grid gap-2 sm:grid-cols-3">
          <Input placeholder="O‘quvchi kodi" value={code} onChange={(e) => setCode(e.target.value)} />
          {role === "parent" && <Input placeholder="Ro‘yxatdagi telefon raqamingiz" value={phone} onChange={(e) => setPhone(e.target.value)} />}
          <Button disabled={!code} onClick={link}>Bog‘lash</Button>
        </div>
      </Card>
      {ids.length > 0 && <>
        <StatsPanel instId={instId} studentIds={ids} /><AttendanceHistory instId={instId}/><PortalHomework instId={instId} student={role==='student'}/>
        <div className="grid gap-6 md:grid-cols-2">
          <Card title={t("attendanceHistory")}><ul className="space-y-1 text-sm">{(history.data ?? []).map((h) => <li key={h.id} className="flex items-center justify-between border-t py-2"><span>{h.lessons?.lesson_date} · {h.lessons?.subjects?.name ?? "—"}</span><span className={`rounded px-2 py-0.5 text-xs ${statusColor[h.status]}`}>{t(h.status)}</span></li>)}</ul></Card>
          <Card title={t("grades")}><ul className="space-y-1 text-sm">{(grades.data ?? []).map((g) => <li key={g.id} className="border-t py-2"><b>{g.value}</b> · {g.subjects?.name ?? "—"} · {g.grade_date} {g.note && `— ${g.note}`}</li>)}</ul></Card>
        </div>
        <SchoolReports instId={instId}/><Card title={t("finance")}><ul className="text-sm">{(pays.data ?? []).map((p) => <li key={p.id} className="border-t py-2">{p.month} · {Number(p.amount).toLocaleString()} · {p.paid ? t("paid") : t("unpaid")}</li>)}</ul></Card>
      </>}
    </div>
  );
}
