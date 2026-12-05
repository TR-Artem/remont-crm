"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { ROLE_LABELS, formatShortName, type Role } from "@/lib/domain";
import ThemeToggle from "@/components/ThemeToggle";

const ALL_ITEMS: { href: string; label: string; roles: Role[] }[] = [
  { href: "/requests", label: "Заявки", roles: ["callcenter", "admin", "director", "regional_director"] },
  { href: "/requests/analytics", label: "Аналитика заявок", roles: ["director", "regional_director"] },
  { href: "/ads/sources", label: "Реклама", roles: ["admin", "director", "regional_director"] },
  { href: "/ads/reports", label: "Отчёты по рекламе", roles: ["admin", "director", "regional_director"] },
  { href: "/ads/analytics", label: "Аналитика рекламы", roles: ["admin", "director", "regional_director"] },
  { href: "/accounting", label: "Бухгалтерия", roles: ["director", "regional_director"] },
  { href: "/chat", label: "Чат", roles: ["master", "callcenter", "admin", "director", "regional_director"] },
  { href: "/employees", label: "Сотрудники", roles: ["director", "regional_director"] },
];

export default function Sidebar({ role, userName }: { role: Role; userName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = ALL_ITEMS.filter((i) => i.roles.includes(role));

  const brand = (
    <div className="flex items-baseline gap-3">
      <Link href="/requests" className="font-display text-2xl italic leading-none tracking-[-0.02em] text-ink">
        РемонтCRM
      </Link>
      <span className="pill tone-ochre">демо</span>
    </div>
  );

  const nav = (
    <nav aria-label="Разделы" className="mt-10">
      <ol className="border-t border-hair">
        {items.map((item, index) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const isRequests = item.href === "/requests";
          return (
            <li key={item.href} className="border-b border-hair">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`group -mx-3 flex items-baseline gap-4 px-3 py-3 text-[15px] transition-colors ${
                  active
                    ? "bg-accent-light font-semibold text-accent"
                    : "text-text-secondary hover:bg-row-hover hover:text-ink"
                }`}
              >
                <span
                  className={`font-display text-xs tabular ${
                    isRequests || active ? "font-semibold text-accent" : "text-text-muted"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={`link-ink ${active ? "text-accent" : ""} ${isRequests && !active ? "text-accent" : ""}`}>
                  {item.label}
                </span>
                {isRequests && (
                  <span aria-hidden className="ml-auto h-2 w-2 self-center rounded-[2px] bg-accent" />
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  const footer = (
    <div className="mt-auto pt-8 text-sm">
      <p className="eyebrow">{ROLE_LABELS[role]}</p>
      <p className="mt-1 font-semibold text-ink">{formatShortName(userName)}</p>
      <div className="mt-3 flex flex-col items-start gap-2">
        <ThemeToggle />
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="link-ink text-sm text-text-secondary hover:text-ink"
        >
          Выйти
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Мобильная шапка: тот же бренд, меню раскрывается списком с линиями */}
      <div className="flex items-center justify-between border-b border-hair px-5 py-4 md:hidden">
        {brand}
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="link-ink text-sm font-semibold text-ink"
        >
          {open ? "Закрыть" : "Меню"}
        </button>
      </div>
      {open && (
        <div className="flex flex-col border-b border-hair bg-paper px-5 pb-6 md:hidden">
          {nav}
          {footer}
        </div>
      )}

      {/* Десктоп: колонка с линией справа, без тёмного блока */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-hair px-7 py-9 md:flex">
        {brand}
        {nav}
        {footer}
      </aside>
    </>
  );
}
