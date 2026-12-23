import { ClientOnly, createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LayoutGrid, Map as MapIcon, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { CatalogFilters } from "@/components/site/CatalogFilters";
import { HouseCard } from "@/components/site/HouseCard";
import { HousesMap } from "@/components/site/HousesMap";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { parseCatalogSearch, type CatalogSearch } from "@/data/catalog-search";
import { amenityLabel, filterHouses, formatPrice, type SortKey } from "@/data/houses";
import { catalogHousesQuery } from "@/lib/catalog-query";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/catalog")({
  validateSearch: (raw: Record<string, unknown>): CatalogSearch => parseCatalogSearch(raw),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogHousesQuery),
  head: () => ({
    meta: [
      { title: "Каталог домов и коттеджей в Подмосковье — Загородом" },
      {
        name: "description",
        content:
          "Каталог домов посуточно в Москве и области: фильтры по числу гостей, цене, направлению и развлечениям — баня, бассейн, бильярд, теннис, хамам, сауна.",
      },
      { property: "og:title", content: "Каталог домов и коттеджей — Загородом" },
      {
        property: "og:description",
        content: "Фильтры по гостям и развлечениям, все дома на карте Подмосковья.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CatalogPage,
});

function housesWord(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "дом";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "дома";
  return "домов";
}

function CatalogPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/catalog" });
  const { data: houses } = useSuspenseQuery(catalogHousesQuery);
  const results = useMemo(() => filterHouses(houses, search), [houses, search]);
  const view = search.view ?? "list";

  const update = (patch: Partial<CatalogSearch>) => {
    void navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  };

  const chips: { label: string; clear: Partial<CatalogSearch> }[] = [];
  if (search.guests) chips.push({ label: `от ${search.guests} гостей`, clear: { guests: undefined } });
  if (search.price) chips.push({ label: `будни до ${formatPrice(search.price)}`, clear: { price: undefined } });
  if (search.weekendPrice)
    chips.push({
      label: `выходные до ${formatPrice(search.weekendPrice)}`,
      clear: { weekendPrice: undefined },
    });
  if (search.newYearPrice)
    chips.push({
      label: `Новый год до ${formatPrice(search.newYearPrice)}`,
      clear: { newYearPrice: undefined },
    });
  if (search.distance !== undefined)
    chips.push({ label: `от МКАД до ${search.distance} км`, clear: { distance: undefined } });
  if (search.direction) chips.push({ label: search.direction, clear: { direction: undefined } });
  if (search.side) chips.push({ label: search.side, clear: { side: undefined } });
  search.amenities?.forEach((a) =>
    chips.push({
      label: amenityLabel(a),
      clear: {
        amenities: search.amenities?.filter((x) => x !== a).length
          ? search.amenities.filter((x) => x !== a)
          : undefined,
      },
    }),
  );

  const filterCount = chips.length;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container-page pt-8 md:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Москва и Подмосковье
            </p>
            <h1 className="text-4xl md:text-6xl">Дома и коттеджи</h1>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/podbor">
              <Sparkles /> Подобрать с ИИ по описанию
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[300px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <CatalogFilters search={search} onChange={update} />
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal /> Фильтры
                    {filterCount > 0 && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-primary-foreground">
                        {filterCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[90vw] max-w-sm overflow-y-auto bg-background">
                  <SheetHeader>
                    <SheetTitle className="font-display text-3xl font-medium">Фильтры</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 pb-8">
                    <CatalogFilters search={search} onChange={update} />
                  </div>
                </SheetContent>
              </Sheet>

              <p className="mr-auto text-sm text-muted-foreground">
                Найдено <span className="font-semibold text-foreground">{results.length}</span>{" "}
                {housesWord(results.length)}
              </p>

              <Select
                value={search.sort ?? "popular"}
                onValueChange={(v) => update({ sort: v === "popular" ? undefined : (v as SortKey) })}
              >
                <SelectTrigger className="h-9 w-auto gap-2 rounded-full bg-card" aria-label="Сортировка">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Популярные</SelectItem>
                  <SelectItem value="price-asc">Сначала дешевле</SelectItem>
                  <SelectItem value="price-desc">Сначала дороже</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex rounded-full border bg-card p-1" role="group" aria-label="Вид">
                {(
                  [
                    { v: "list", label: "Список", Icon: LayoutGrid },
                    { v: "map", label: "Карта", Icon: MapIcon },
                  ] as const
                ).map(({ v, label, Icon }) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => update({ view: v === "list" ? undefined : v })}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors",
                      view === v ? "bg-forest text-forest-foreground" : "hover:bg-muted",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {chips.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => update(c.clear)}
                    className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground hover:bg-secondary/70"
                  >
                    {c.label} <X className="size-3.5" aria-label="Убрать" />
                  </button>
                ))}
              </div>
            )}

            {view === "map" && (
              <ClientOnly fallback={<div className="mt-6 h-[60vh] rounded-3xl bg-muted" />}>
                <HousesMap houses={results} className="mt-6 h-[60vh] min-h-[420px]" />
              </ClientOnly>
            )}

            {results.length === 0 ? (
              <div className="mt-10 rounded-3xl border border-dashed p-10 text-center">
                <h2 className="text-3xl">Ничего не нашлось</h2>
                <p className="mt-2 text-muted-foreground">
                  Попробуйте убрать часть развлечений или увеличить цену.
                </p>
                <Button
                  className="mt-6"
                  onClick={() =>
                    update({ guests: undefined, price: undefined, weekendPrice: undefined, newYearPrice: undefined, distance: undefined, amenities: undefined, direction: undefined, side: undefined })
                  }
                >
                  Сбросить фильтры
                </Button>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((h) => (
                  <HouseCard key={h.id} house={h} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
