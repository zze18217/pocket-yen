"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CirclePlus,
  Coins,
  ListOrdered,
  Plus,
  Settings,
} from "lucide-react";
import { clsx } from "clsx";
import { usePreferences } from "@/components/PreferencesProvider";
import type { Language } from "@/lib/i18n";
const navItems = [
  { href: "/", label: "仪表盘", icon: BarChart3 },
  { href: "/add", label: "添加", icon: CirclePlus },
  { href: "/records", label: "记录", icon: ListOrdered },
  { href: "/settings", label: "设置", icon: Settings },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, language, setLanguage } = usePreferences();
  const pathname = usePathname().replace(/\/$/, "") || "/";
  return (
    <div className="min-h-screen bg-wash text-ink">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-line bg-paper/90 px-5 py-6 md:block">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-yen text-white">
            <Coins size={19} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-semibold">Penny Pocket</span>
            <span className="block text-xs text-muted">
              {t("通用记账工具")}
            </span>
          </span>
        </Link>

        <nav className="mt-8 grid gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition",
                  isActive
                    ? "bg-wash text-ink"
                    : "text-muted hover:bg-wash hover:text-ink",
                )}
              >
                <Icon size={18} aria-hidden="true" />
                {t(item.label)}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/add"
          className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-yen px-4 text-sm font-semibold text-white shadow-soft transition hover:bg-[#b85f05]"
        >
          <Plus size={18} aria-hidden="true" />
          {t("添加支出")}
        </Link>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur md:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-yen text-white">
              <Coins size={16} aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold">Penny Pocket</span>
          </Link>
          <LanguagePicker language={language} setLanguage={setLanguage} />
        </header>
        <div className="hidden justify-end px-8 pt-4 md:flex">
          <LanguagePicker language={language} setLanguage={setLanguage} />
        </div>

        <main className="mx-auto w-full max-w-6xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-5 md:px-8 md:pb-10 md:pt-8">
          {children}
          <footer
            lang="en"
            className="mt-10 border-t border-line pt-5 text-center text-xs leading-6 text-muted"
          >
            <p>Penny Pocket</p>
            <p>
              Contact:{" "}
              <a
                href="mailto:zze18217@gmail.com"
                className="break-all underline underline-offset-2 hover:text-ink"
              >
                zze18217@gmail.com
              </a>
            </p>
          </footer>
        </main>
      </div>

      {pathname !== "/add" ? (
        <Link
          href="/add"
          aria-label={t("添加支出")}
          title={t("添加支出")}
          className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-40 grid size-16 place-items-center rounded-full bg-yen text-white shadow-[0_14px_30px_rgba(217,119,6,0.34)] transition hover:bg-[#b85f05] md:hidden"
        >
          <Plus size={30} strokeWidth={2.5} aria-hidden="true" />
        </Link>
      ) : null}

      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t border-line bg-paper/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "grid min-h-16 place-items-center gap-1 rounded-md text-[11px] font-medium transition",
                isActive ? "text-yen" : "text-muted",
              )}
            >
              <Icon size={19} aria-hidden="true" />
              {t(item.label)}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
function LanguagePicker({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: (language: Language) => void;
}) {
  const { t } = usePreferences();
  return (
    <div
      className="flex shrink-0 items-center gap-1"
      role="group"
      aria-label={t("Language / 言語 / 语言")}
    >
      {(
        [
          ["ja", t("日本語")],
          ["zh", t("中文")],
          ["en", "EN"],
        ] as const
      ).map(([code, label]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={language === code}
          className={`min-h-11 min-w-11 rounded-md px-2 text-xs ${language === code ? "bg-peach text-cocoa" : "text-muted"}`}
          onClick={() => setLanguage(code)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
