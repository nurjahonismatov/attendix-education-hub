import { Moon, Sun, GraduationCap } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n, toggleTheme, type Lang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

export function TopBar({ right }: { right?: ReactNode }) {
  const { lang, setLang } = useI18n();
  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-normal">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><GraduationCap className="size-5" /></span>
          ATTENDIX
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-lg border p-0.5 text-xs">
            {(["uz", "ru", "en"] as Lang[]).map((l) => (
              <Button variant="ghost" size="sm" key={l} onClick={() => setLang(l)} className={`rounded-md px-2 py-1 uppercase ${lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{l}</Button>
            ))}
          </div>
          <Button variant="ghost" size="icon" aria-label="Theme" onClick={toggleTheme}><Sun className="size-4 dark:hidden" /><Moon className="hidden size-4 dark:block" /></Button>
          {right}
        </div>
      </div>
    </header>
  );
}
