"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { DEMO_PASSWORDS } from "@/prisma/demo-passwords";
import ThemeToggle from "@/components/ThemeToggle";

const DEMO_ACCOUNTS = [
  { login: "director", role: "Директор", note: "видит кассу, рекламу и всю команду" },
  { login: "callcenter", role: "Колл-центр", note: "принимает заявки и правит их первые сутки" },
  { login: "master1", role: "Мастер", note: "получает задачи и пишет в общий чат" },
];

export default function LoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await doLogin(login, password);
  }

  async function doLogin(loginValue: string, passwordValue: string) {
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", {
      login: loginValue,
      password: passwordValue,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Логин или пароль не подошли. Проверьте раскладку и попробуйте ещё раз.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  function handleDemoLogin(account: (typeof DEMO_ACCOUNTS)[number]) {
    void doLogin(account.login, DEMO_PASSWORDS[account.login] ?? "");
  }

  return (
    <div className="grid min-h-screen flex-1 md:grid-cols-[1.15fr_1fr]">
      <section className="flex flex-col justify-between border-b border-hair px-6 py-8 md:border-b-0 md:border-r md:px-14 md:py-12">
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-xl italic tracking-[-0.02em]">РемонтCRM</p>
          <ThemeToggle />
        </div>

        <div className="mt-20 md:mt-0">
          <p className="eyebrow">Журнал заявок</p>
          <h1 className="mt-5 font-display text-[44px] leading-[0.98] tracking-[-0.035em] text-ink md:text-[76px]">
            От звонка
            <br />
            до <em className="text-accent">кассы</em>,
            <br />
            на одном экране.
          </h1>
          <p className="mt-8 max-w-md text-[17px] leading-relaxed text-text-secondary">
            Колл-центр принимает звонок, мастер выезжает, администратор закрывает заявку с фото чека,
            директор видит деньги. Всё в одной ленте.
          </p>
        </div>

        <p className="mt-16 text-xs text-text-muted md:mt-0">
          Демо. Имена, адреса и суммы вымышлены.
        </p>
      </section>

      <section className="flex flex-col justify-center px-6 py-10 md:px-14">
        <div className="w-full max-w-sm">
          <form onSubmit={handleSubmit}>
            <p className="eyebrow">Вход по логину</p>
            <div className="mt-6 space-y-6">
              <div>
                <label className="field-label" htmlFor="login">Логин</label>
                <input
                  id="login"
                  className="input"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="например, callcenter"
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="password">Пароль</label>
                <input
                  id="password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>
            {error && <p className="mt-6 text-sm text-danger">{error}</p>}
            <button type="submit" className="btn-primary mt-8 w-full" disabled={loading}>
              {loading ? "Входим…" : "Войти"}
            </button>
          </form>

          <div className="mt-14">
            <p className="eyebrow">Или посмотрите глазами роли</p>
            <ul className="mt-4 border-t border-hair">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.login} className="border-b border-hair">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoLogin(account)}
                    className="group flex w-full items-center justify-between gap-4 py-4 text-left disabled:opacity-50"
                  >
                    <span>
                      <span className="link-ink font-display text-2xl tracking-[-0.02em] text-ink">
                        {account.role}
                      </span>
                      <span className="mt-1 block text-sm text-text-secondary">{account.note}</span>
                    </span>
                    <span
                      aria-hidden
                      className="font-display text-xl text-text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
                    >
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-text-muted">
              Исходный код на{" "}
              <a
                href="https://github.com/TR-Artem/remont-crm"
                target="_blank"
                rel="noreferrer"
                className="link-ink text-text-secondary hover:text-ink"
              >
                GitHub
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
