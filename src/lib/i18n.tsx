import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from '@/integrations/supabase/client';
import {useAuth} from '@/hooks/use-auth';

export type Lang = "uz" | "ru" | "en";
const dict = {
  reports: { uz: "Hisobotlar", ru: "Отчёты", en: "Reports" },
  homework: { uz: "Uy vazifalari", ru: "Домашние задания", en: "Homework" },
  profile: { uz: "Profil", ru: "Профиль", en: "Profile" },
  subscription: { uz: "Obuna", ru: "Подписка", en: "Subscription" },
  tools: { uz: "Jadval va vazifalar", ru: "Расписание и задания", en: "Timetable and homework" },
  day: { uz: "Bugun", ru: "Сегодня", en: "Today" },
  week: { uz: "Hafta", ru: "Неделя", en: "Week" },
  month: { uz: "Oy", ru: "Месяц", en: "Month" },
  year: { uz: "Yil", ru: "Год", en: "Year" },
  teacherPanel: { uz: "O‘qituvchi paneli", ru: "Кабинет учителя", en: "Teacher workspace" },
  parentPanel: { uz: "Ota-ona portali", ru: "Кабинет родителя", en: "Parent portal" },
  studentPanel: { uz: "O‘quvchi portali", ru: "Кабинет ученика", en: "Student portal" },
  approve: { uz: "Tasdiqlash", ru: "Подтвердить", en: "Approve" },
  paid: { uz: "To‘langan", ru: "Оплачено", en: "Paid" },
  unpaid: { uz: "Qarzdor", ru: "Не оплачено", en: "Unpaid" },
  branches: { uz: "Filiallar", ru: "Филиалы", en: "Branches" },
  timetable: { uz: "Dars jadvali", ru: "Расписание", en: "Timetable" },
  ai: { uz: "AI tahlil yordamchisi", ru: "ИИ-аналитик", en: "AI analytics assistant" },
  attendanceHistory: { uz: "Davomat tarixi", ru: "История посещаемости", en: "Attendance history" },
  tagline: { uz: "Bitta platforma. To‘liq ta’lim nazorati.", ru: "Одна платформа. Полный контроль обучения.", en: "One Platform. Complete Education Control." },
  signIn: { uz: "Kirish", ru: "Войти", en: "Sign in" },
  signUp: { uz: "Ro‘yxatdan o‘tish", ru: "Регистрация", en: "Sign up" },
  signOut: { uz: "Chiqish", ru: "Выйти", en: "Sign out" },
  email: { uz: "Email", ru: "Email", en: "Email" },
  password: { uz: "Parol", ru: "Пароль", en: "Password" },
  dashboard: { uz: "Boshqaruv", ru: "Панель", en: "Dashboard" },
  students: { uz: "O‘quvchilar", ru: "Ученики", en: "Students" },
  groups: { uz: "Guruhlar", ru: "Группы", en: "Groups" },
  subjects: { uz: "Fanlar", ru: "Предметы", en: "Subjects" },
  members: { uz: "Xodimlar", ru: "Сотрудники", en: "Members" },
  attendance: { uz: "Davomat", ru: "Посещаемость", en: "Attendance" },
  stats: { uz: "Statistika", ru: "Статистика", en: "Statistics" },
  finance: { uz: "Moliya", ru: "Финансы", en: "Finance" },
  grades: { uz: "Baholar", ru: "Оценки", en: "Grades" },
  sms: { uz: "SMS", ru: "SMS", en: "SMS" },
  audit: { uz: "Audit", ru: "Аудит", en: "Audit" },
  settings: { uz: "Sozlamalar", ru: "Настройки", en: "Settings" },
  add: { uz: "Qo‘shish", ru: "Добавить", en: "Add" },
  save: { uz: "Saqlash", ru: "Сохранить", en: "Save" },
  name: { uz: "Ism", ru: "Имя", en: "Name" },
  present: { uz: "Keldi", ru: "Присутствует", en: "Present" },
  absent: { uz: "Kelmadi", ru: "Отсутствует", en: "Absent" },
  late: { uz: "Kechikdi", ru: "Опоздал", en: "Late" },
  excused: { uz: "Sababli", ru: "Уважительно", en: "Excused" },
  left_early: { uz: "Erta ketdi", ru: "Ушёл раньше", en: "Left early" },
  exportExcel: { uz: "Excel’ga yuklash", ru: "Экспорт в Excel", en: "Export to Excel" },
  print: { uz: "PDF (chop etish)", ru: "PDF (печать)", en: "PDF (print)" },
} as const;
export type Key = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({
  lang: "uz", setLang: () => {}, t: (k) => dict[k].uz,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const {user}=useAuth();
  const [lang, setLangState] = useState<Lang>("uz");
  useEffect(() => {
    const s = localStorage.getItem("lang");
    if (s === "uz" || s === "ru" || s === "en") setLangState(s);
    if (localStorage.getItem("theme") === "dark") document.documentElement.classList.add("dark");
  }, []);
  useEffect(()=>{if(!user)return;let alive=true;void supabase.from('profiles').select('language,theme').eq('id',user.id).maybeSingle().then(r=>{if(!alive||!r.data)return;const l=r.data.language;if(l==='uz'||l==='ru'||l==='en'){setLangState(l);localStorage.setItem('lang',l);document.documentElement.lang=l;}document.documentElement.classList.toggle('dark',r.data.theme==='dark');localStorage.setItem('theme',r.data.theme);});return()=>{alive=false;};},[user?.id]);
  const setLang = (l: Lang) => { localStorage.setItem("lang", l); setLangState(l);document.documentElement.lang=l;if(user)void supabase.from('profiles').update({language:l}).eq('id',user.id); };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[k][lang] }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);

export function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");
  void supabase.auth.getUser().then(({data})=>{if(data.user)void supabase.from('profiles').update({theme:dark?'dark':'light'}).eq('id',data.user.id);});
}
