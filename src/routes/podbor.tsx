import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  BedDouble,
  Check,
  CircleAlert,
  LoaderCircle,
  MapPin,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AmenityIcon } from "@/components/site/AmenityIcon";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  FIT_LABELS,
  MATCH_QUERY_MAX,
  matchQuerySchema,
  type MatchFit,
  type MatchResult,
} from "@/data/house-match";
import { amenityLabel, formatPrice, type House } from "@/data/houses";
import { matchHouses } from "@/lib/house-match.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/podbor")({
  validateSearch: (raw: Record<string, unknown>): { q?: string | undefined } => ({
    q: typeof raw["q"] === "string" && raw["q"].trim() ? raw["q"].slice(0, MATCH_QUERY_MAX) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Подбор дома с ИИ — опишите отдых своими словами | Загородом" },
      {
        name: "description",
        content:
          "Расскажите, какой отдых вы планируете: сколько гостей, бюджет, баня или бассейн, — и ИИ подберёт подходящие дома в Подмосковье с объяснением выбора.",
      },
      { property: "og:title", content: "Подбор загородного дома с ИИ — Загородом" },
      {
        property: "og:description",
        content: "Опишите отдых своими словами — подберём дома из каталога и объясним, почему они подходят.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PodborPage,
});

const EXAMPLES = [
  "Юбилей мамы на 25 человек в начале июня: нужен банкетный зал и кейтеринг, не дальше 40 км от МКАД",
  "Тихие выходные вдвоём у воды, с сауной или баней, до 20 000 ₽ за ночь",
  "Корпоратив на 15 человек с бассейном и бильярдом, по Новой Риге",
  "Семья с детьми, 8 человек, хотим баню и лес рядом, бюджет до 25 000 ₽",
];

const FIT_STYLES: Record<MatchFit, string> = {
  excellent: "bg-forest text-forest-foreground",
  good: "bg-secondary text-secondary-foreground",
  partial: "bg-muted text-muted-foreground",
};

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; query: string; result: MatchResult; houses: House[] }
  | { kind: "error"; message: string };

function PodborPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/podbor" });
  const runMatch = useServerFn(matchHouses);
  const [query, setQuery] = useState(q ?? "");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const resultsRef = useRef<HTMLDivElement>(null);
  const autoRan = useRef(false);

  const submit = async (text: string) => {
    const parsed = matchQuerySchema.safeParse({ query: text });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? "Проверьте описание");
      return;
    }
    setFieldError(null);
    setStatus({ kind: "loading" });
    void navigate({ search: { q: parsed.data.query }, replace: true, resetScroll: false });
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    try {
      const res = await runMatch({ data: parsed.data });
      setStatus(
        res.ok
          ? { kind: "done", query: parsed.data.query, result: res.result, houses: res.houses }
          : { kind: "error", message: res.error },
      );
    } catch (e) {
      console.error(e);
      setStatus({ kind: "error", message: "Не удалось связаться с сервером. Попробуйте ещё раз." });
    }
  };

  useEffect(() => {
    if (q && !autoRan.current) {
      autoRan.current = true;
      void submit(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loading = status.kind === "loading";

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container-page pt-8 md:pt-12">
        <div className="mx-auto max-w-3xl">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
            <Sparkles className="size-4" aria-hidden /> Подбор с ИИ
          </p>
          <h1 className="mt-2 text-4xl md:text-6xl">
            Опишите отдых — <em className="text-primary">подберём дом</em>
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Напишите своими словами: повод, сколько вас, бюджет, что обязательно должно быть в доме
            и куда удобно ехать. Мы сравним пожелания со всем каталогом и объясним выбор.
          </p>

          <form
            className="mt-8 rounded-3xl bg-card p-3 shadow-lift"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(query);
            }}
          >
            <label htmlFor="match-query" className="sr-only">
              Опишите, какой отдых вы планируете
            </label>
            <Textarea
              id="match-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  void submit(query);
                }
              }}
              maxLength={MATCH_QUERY_MAX}
              rows={4}
              placeholder="Например: день рождения на 12 человек в июле, хотим баню и бассейн, до 35 000 ₽ за сутки, по Новорижскому шоссе"
              aria-invalid={!!fieldError}
              className="min-h-28 resize-none border-0 bg-transparent px-3 py-2 text-base shadow-none focus-visible:ring-0 md:text-base"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-2 pt-3">
              <span className={cn("text-xs", fieldError ? "text-destructive" : "text-muted-foreground")}>
                {fieldError ?? `${query.length} / ${MATCH_QUERY_MAX}`}
              </span>
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
                {loading ? "Подбираем…" : "Подобрать дома"}
              </Button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(ex);
                  void submit(ex);
                }}
                className="rounded-full border bg-card px-3 py-1.5 text-left text-sm transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div ref={resultsRef} className="mx-auto mt-14 max-w-5xl scroll-mt-28" aria-live="polite">
          {status.kind === "loading" && <LoadingState />}
          {status.kind === "error" && (
            <div className="rounded-3xl border border-dashed p-8 text-center">
              <CircleAlert className="mx-auto size-8 text-destructive" aria-hidden />
              <p className="mt-3 text-lg">{status.message}</p>
              <Button asChild variant="outline" className="mt-5">
                <Link to="/catalog">Открыть каталог</Link>
              </Button>
            </div>
          )}
          {status.kind === "done" && <Results result={status.result} houses={status.houses} />}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function LoadingState() {
  return (
    <div>
      <p className="flex items-center gap-2 text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
        Сравниваем ваши пожелания с каталогом — обычно это занимает 10–20 секунд
      </p>
      <div className="mt-6 grid gap-5">
        {[0, 1].map((i) => (
          <div key={i} className="grid gap-5 rounded-3xl bg-card p-4 shadow-soft md:grid-cols-[280px_1fr]">
            <Skeleton className="aspect-[4/3] rounded-2xl" />
            <div className="flex flex-col gap-3 py-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Results({ result, houses }: { result: MatchResult; houses: House[] }) {
  return (
    <div>
      {result.summary && <p className="max-w-3xl text-lg leading-relaxed">{result.summary}</p>}
      {result.matches.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed p-8 text-center">
          <p className="text-lg">Подходящих домов не нашлось.</p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/catalog">Посмотреть весь каталог</Link>
          </Button>
        </div>
      ) : (
        <ol className="mt-8 grid gap-5">
          {result.matches.map((m, i) => {
            const house = houses.find((h) => h.id === m.houseId);
            if (!house) return null;
            return (
              <li
                key={m.houseId}
                className="animate-rise grid gap-5 overflow-hidden rounded-3xl bg-card p-4 shadow-soft md:grid-cols-[280px_1fr] md:p-5"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <Link
                  to="/houses/$id"
                  params={{ id: house.id }}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-2xl"
                >
                  <img
                    src={house.images[0]}
                    alt={house.title}
                    loading="lazy"
                    width={1280}
                    height={896}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span
                    className={cn(
                      "absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold",
                      FIT_STYLES[m.fit],
                    )}
                  >
                    {FIT_LABELS[m.fit]}
                  </span>
                </Link>
                <div className="flex min-w-0 flex-col">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-wider text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden />
                      {house.town}
                      {house.distanceKm > 0 && <> · {house.distanceKm} км от МКАД</>}
                    </span>
                    <span className="flex items-center gap-1 normal-case tracking-normal">
                      <Star className="size-3.5 fill-primary text-primary" aria-hidden />
                      {house.rating === null ? "Новый" : house.rating.toFixed(1)}
                    </span>
                  </p>
                  <h2 className="mt-1.5 text-3xl leading-tight">{house.title}</h2>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {formatPrice(house.pricePerNight)} <span className="font-normal text-muted-foreground">/ сутки</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="size-4" aria-hidden /> до {house.guests}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <BedDouble className="size-4" aria-hidden /> {house.bedrooms} спальни
                    </span>
                  </div>

                  {m.reasons.length > 0 && (
                    <div className="mt-4">
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-forest">
                        Почему подходит
                      </h3>
                      <ul className="mt-2 space-y-1.5">
                        {m.reasons.map((r) => (
                          <li key={r} className="flex gap-2 text-sm">
                            <Check className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden />
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {m.caveats.length > 0 && (
                    <div className="mt-3">
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-primary">
                        Учтите
                      </h3>
                      <ul className="mt-2 space-y-1.5">
                        {m.caveats.map((c) => (
                          <li key={c} className="flex gap-2 text-sm text-muted-foreground">
                            <CircleAlert className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {house.amenities.map((a) => (
                        <span
                          key={a}
                          title={amenityLabel(a)}
                          className="flex size-8 items-center justify-center rounded-full bg-muted text-forest"
                        >
                          <AmenityIcon amenity={a} className="size-4" />
                          <span className="sr-only">{amenityLabel(a)}</span>
                        </span>
                      ))}
                    </div>
                    <Button asChild>
                      <Link to="/houses/$id" params={{ id: house.id }}>
                        Выбрать даты <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-6 text-xs text-muted-foreground">
        Подбор сделан ИИ по данным каталога — точные условия и свободные даты подтвердит менеджер.
      </p>
    </div>
  );
}
