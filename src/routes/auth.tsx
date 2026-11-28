import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { rememberRedirect, safeRedirect, takeRememberedRedirect } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";

type AuthSearch = { redirect?: string };

export const Route = createFileRoute("/auth")({
  validateSearch: (raw: Record<string, unknown>): AuthSearch =>
    typeof raw["redirect"] === "string" ? { redirect: raw["redirect"] } : {},
  head: () => ({
    meta: [
      { title: "Вход для владельцев домов — СнимиДом" },
      {
        name: "description",
        content: "Войдите или зарегистрируйтесь, чтобы разместить свой дом в каталоге СнимиДом.",
      },
      { property: "og:title", content: "Вход для владельцев домов — СнимиДом" },
      { property: "og:description", content: "Разместите свой дом или коттедж в каталоге аренды Подмосковья." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function authErrorText(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Неверная почта или пароль";
  if (m.includes("not confirmed")) return "Подтвердите почту — откройте ссылку из письма, которое мы отправили";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Эта почта уже зарегистрирована — войдите";
  if (m.includes("pwned") || m.includes("weak") || m.includes("known to be"))
    return "Этот пароль слишком простой или встречался в утечках — придумайте другой";
  if (m.includes("rate limit") || m.includes("too many")) return "Слишком много попыток. Подождите минуту";
  if (m.includes("password")) return "Пароль — не короче 8 символов";
  return "Не получилось войти. Попробуйте ещё раз";
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path fill="currentColor" d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.68 3.7 14.55 2.75 12 2.75 6.9 2.75 2.75 6.9 2.75 12S6.9 21.25 12 21.25c5.34 0 8.88-3.75 8.88-9.04 0-.6-.07-1.06-.15-1.51Z" />
    </svg>
  );
}

function AuthPage() {
  const search = Route.useSearch();
  const router = useRouter();
  const { user, ready } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<null | "email" | "google" | "lovable">(null);
  const [checkEmail, setCheckEmail] = useState(false);

  // Signed in (also after returning from Google) → go where the owner was heading.
  useEffect(() => {
    if (!ready || !user) return;
    const dest = safeRedirect(search.redirect ?? takeRememberedRedirect());
    void router.navigate({ href: dest, replace: true });
  }, [ready, user, search.redirect, router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Укажите почту");
    if (password.length < 8) return setError("Пароль — не короче 8 символов");
    if (mode === "signup" && name.trim().length < 2) return setError("Укажите имя");
    setPending("email");
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) setError(authErrorText(err.message));
      } else {
        rememberRedirect(safeRedirect(search.redirect));
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: { name: name.trim(), phone: phone.trim() },
          },
        });
        if (err) setError(authErrorText(err.message));
        else if (!data.session) setCheckEmail(true);
      }
    } finally {
      setPending(null);
    }
  };

  const oauth = async (provider: "google" | "lovable") => {
    setError(null);
    setPending(provider);
    rememberRedirect(safeRedirect(search.redirect));
    const res = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if ("error" in res && res.error) {
      setError("Не получилось войти. Попробуйте ещё раз");
      setPending(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container-page grid gap-10 py-12 md:grid-cols-[1fr_minmax(0,28rem)] md:items-center md:py-20">
        <section className="max-w-lg">
          <p className="text-sm font-medium uppercase tracking-widest text-primary">Владельцам</p>
          <h1 className="mt-3 text-4xl leading-tight md:text-5xl">Сдавайте свой дом гостям из Москвы</h1>
          <p className="mt-4 text-muted-foreground">
            Добавьте дом с фото, ценой и свободными датами. Менеджер проверит объявление, и оно появится в
            каталоге рядом с другими домами. Заявки гостей приходят менеджеру, он согласует их с вами.
          </p>
        </section>

        <section className="rounded-3xl border bg-card p-6 shadow-sm md:p-8">
          {checkEmail ? (
            <div role="status">
              <CheckCircle2 className="size-8 text-forest" aria-hidden />
              <h2 className="mt-3 text-2xl">Проверьте почту</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Мы отправили письмо на {email.trim()}. Откройте ссылку из него — и вы попадёте в кабинет владельца.
              </p>
              <Button variant="outline" className="mt-5 w-full" onClick={() => setCheckEmail(false)}>
                Назад ко входу
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1 text-sm font-medium" role="tablist">
                {(["signin", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => {
                      setMode(m);
                      setError(null);
                    }}
                    className={cn(
                      "rounded-full px-3 py-2 transition-colors",
                      mode === m ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {m === "signin" ? "Вход" : "Регистрация"}
                  </button>
                ))}
              </div>

              <div className="mt-6 grid gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full"
                  disabled={pending !== null}
                  onClick={() => void oauth("google")}
                >
                  {pending === "google" ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
                  Войти через Google
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full"
                  disabled={pending !== null}
                  onClick={() => void oauth("lovable")}
                >
                  {pending === "lovable" && <Loader2 className="animate-spin" />}
                  Войти через Lovable
                </Button>
              </div>

              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> или по почте <span className="h-px flex-1 bg-border" />
              </div>

              <form onSubmit={onSubmit} className="space-y-4" noValidate>
                {mode === "signup" && (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="auth-name">Имя</Label>
                      <Input
                        id="auth-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={100}
                        autoComplete="name"
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="auth-phone">
                        Телефон <span className="font-normal text-muted-foreground">— для связи с менеджером</span>
                      </Label>
                      <Input
                        id="auth-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        maxLength={30}
                        autoComplete="tel"
                        placeholder="+7 900 000-00-00"
                        className="h-11 rounded-xl"
                      />
                    </div>
                  </>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="auth-email">Почта</Label>
                  <Input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="auth-password">Пароль</Label>
                  <Input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    className="h-11 rounded-xl"
                  />
                </div>
                {error && (
                  <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" size="lg" className="h-11 w-full" disabled={pending !== null}>
                  {pending === "email" && <Loader2 className="animate-spin" />}
                  {mode === "signin" ? "Войти" : "Зарегистрироваться"}
                </Button>
              </form>
              <p className="mt-5 text-center text-xs text-muted-foreground">
                Ищете дом для отдыха? <Link to="/catalog" className="underline">Перейти в каталог</Link>
              </p>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
