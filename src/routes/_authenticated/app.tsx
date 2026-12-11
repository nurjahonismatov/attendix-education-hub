import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/lib/i18n";
import { TopBar } from "@/components/attendix/TopBar";
import { ProfileSettings } from "@/components/attendix/ProfileSettings";
import {AdminView} from "@/components/attendix/AdminView";
import { DirectorView } from "@/components/attendix/DirectorView";
import { TeacherView } from "@/components/attendix/TeacherView";
import { PortalView } from "@/components/attendix/PortalView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/app")({
  ssr: false,
  head: () => ({ meta: [{ title: "Attendix — Dashboard" }, { name: "description", content: "Your Attendix workspace." }, { property: "og:title", content: "Attendix Dashboard" }, { property: "og:description", content: "Your Attendix workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: AppPage,
});

function AppPage() {
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { t } = useI18n();
  const [settings,setSettings]=useState(false);
  const admin=useQuery({queryKey:["super-admin",user?.id],enabled:!!user,queryFn:async()=>{const r=await supabase.rpc("is_super_admin");if(r.error)throw r.error;return r.data;}});
  const [active, setActive] = useState<string | null>(null);


  const memberships = useQuery({
    queryKey: ["memberships", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from("members").select("id, role, approved, full_name, institution_id, institutions(name, join_code)").eq("user_id", user.id);
      if (error) throw error;
      return data;
    },
  });
  const list = memberships.data ?? [];
  const current = list.find((m) => m.institution_id === active) ?? list[0];

  const access = useQuery({queryKey:['institution-access',current?.institution_id],enabled:!!current?.approved,queryFn:async()=>{if(!current)return false;const r=await supabase.rpc('institution_enabled',{_inst:current.institution_id});if(r.error)throw r.error;return r.data;}});
  return (
    <div className="min-h-screen bg-background">
      <TopBar right={user && (
        <div className="flex items-center gap-2">
          {list.length > 1 && (
            <Select value={current?.institution_id ?? ""} onValueChange={setActive}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>{list.map((m) => <SelectItem key={m.id} value={m.institution_id}>{m.institutions?.name} · {m.role}</SelectItem>)}</SelectContent>
            </Select>
          )}
          <Button variant="ghost" size="sm" onClick={()=>setSettings(!settings)}>{t("profile")}</Button>
          <Button variant="outline" size="sm" onClick={async () => { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); await nav({to:"/auth",replace:true}); }}>{t("signOut")}</Button>
        </div>
      )} />
      <main className="mx-auto max-w-7xl px-4 py-8">
        {settings ? <ProfileSettings/> : admin.data ? <AdminView/> : loading || memberships.isLoading ? <p className="text-muted-foreground">…</p>
          : !current ? <Onboarding />
          : !current.approved ? <p className="border-l-4 border-primary p-6">So‘rovingiz yuborildi. Direktor tasdig‘ini kuting.<Button className="ml-3" variant="outline" onClick={() => qc.invalidateQueries()}>Yangilash</Button></p>
          : access.isPending ? <p>…</p>
          : !access.data ? <p role="status" className="border-l-4 border-destructive p-6">Muassasa obunasi to‘xtatilgan yoki muddati tugagan. Administratorga murojaat qiling.</p>
          : current.role === "director" ? <DirectorView instId={current.institution_id} instName={current.institutions?.name ?? ""} joinCode={current.institutions?.join_code ?? ""} />
          : current.role === "teacher" ? <TeacherView instId={current.institution_id} />
          : <PortalView instId={current.institution_id} role={current.role} />}
      </main>
    </div>
  );
}

function Onboarding() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [inst, setInst] = useState("");
  const [kind, setKind] = useState("school");
  const [code, setCode] = useState("");
  const [role, setRole] = useState<"teacher" | "student" | "parent">("teacher");
  const [phone, setPhone] = useState("");
  const done = () => qc.invalidateQueries({ queryKey: ["memberships"] });

  async function create(): Promise<void> {
    const { error } = await supabase.rpc("create_institution", { _name: inst, _kind: kind, _full_name: name });
    if (error) return void toast.error(error.message);
    toast.success("Muassasa yaratildi"); void done();
  }
  async function join(): Promise<void> {
    const { error } = await supabase.rpc("join_institution", { _code: code, _role: role, _full_name: name, _phone: phone });
    if (error) return void toast.error(error.message);
    toast.success("So‘rov yuborildi — direktor tasdig‘i kerak"); void done();
  }
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Xush kelibsiz!</h1>
      <div className="mt-4 max-w-sm"><Label htmlFor="fn">To‘liq ismingiz</Label><Input id="fn" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Yangi muassasa (Direktor)</h2>
          <div><Label htmlFor="in">Muassasa nomi</Label><Input id="in" value={inst} onChange={(e) => setInst(e.target.value)} /></div>
          <Select value={kind} onValueChange={setKind}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="school">Maktab</SelectItem><SelectItem value="center">O‘quv markazi</SelectItem></SelectContent></Select>
          <Button className="w-full" disabled={!inst || !name} onClick={create}>Yaratish</Button>
        </div>
        <div className="space-y-3 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Kod orqali qo‘shilish</h2>
          <div><Label htmlFor="jc">Muassasa kodi</Label><Input id="jc" value={code} onChange={(e) => setCode(e.target.value)} /></div>
          <Select value={role} onValueChange={(v) => setRole(v as typeof role)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="teacher">O‘qituvchi</SelectItem><SelectItem value="student">O‘quvchi</SelectItem><SelectItem value="parent">Ota-ona</SelectItem></SelectContent></Select>
          <div><Label htmlFor="ph">Telefon</Label><Input id="ph" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998..." /></div>
          <Button className="w-full" variant="secondary" disabled={!code || !name} onClick={join}>Qo‘shilish</Button>
        </div>
      </div>
    </div>
  );
}
