import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Map, Search, Sparkles } from "lucide-react";
import { useState } from "react";

import heroImg from "@/assets/hero.jpg";
import { AmenityIcon } from "@/components/site/AmenityIcon";
import { HouseCard } from "@/components/site/HouseCard";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AMENITIES,
  AMENITY_IMAGES,
  HOUSES,
  filterHouses,
  formatPrice,
  type AmenityKey,
} from "@/data/houses";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Загородом — аренда домов и коттеджей в Москве и Подмосковье" },
      {
        name: "description",
        content:
          "Дома и коттеджи посуточно в Москве и Московской области: баня, бассейн, бильярд, хамам, банкетный зал и кейтеринг. Подбор по числу гостей.",
      },
      { property: "og:title", content: "Загородом — дома и коттеджи в Подмосковье" },
      {
        property: "og:description",
        content: "Подберите дом для отдыха, праздника или корпоратива по числу гостей и развлечениям.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const GUEST_OPTIONS = [2, 4, 6, 8, 10, 15, 20, 30, 40, 50, 100];
const BUDGET_OPTIONS = [15000, 20000, 30000, 50000, 70000, 80000, 100000, 150000, 200000, 300000, 500000];
const ANY = "any";

function HeroSearch() {
  const navigate = useNavigate();
  const [guests, setGuests] = useState<string>(ANY);
  const [amenity, setAmenity] = useState<string>(ANY);
  const [budget, setBudget] = useState<string>(ANY);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void navigate({
          to: "/catalog",
          search: {
            guests: guests === ANY ? undefined : Number(guests),
            amenities: amenity === ANY ? undefined : [amenity as AmenityKey],
            price: budget === ANY ? undefined : Number(budget),
          },
        });
      }}
      className="grid w-full gap-2 rounded-3xl bg-card p-2 text-foreground shadow-lift sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <label className="flex flex-col rounded-2xl px-4 py-2 transition-colors hover:bg-muted">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Гостей
        </span>
        <Select value={guests} onValueChange={setGuests}>
          <SelectTrigger className="h-8 border-0 p-0 text-base shadow-none focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Сколько угодно</SelectItem>
            {GUEST_OPTIONS.map((g) => (
              <SelectItem key={g} value={String(g)}>
                от {g} человек
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label className="flex flex-col rounded-2xl px-4 py-2 transition-colors hover:bg-muted">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Развлечения
        </span>
        <Select value={amenity} onValueChange={setAmenity}>
          <SelectTrigger className="h-8 border-0 p-0 text-base shadow-none focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Любые</SelectItem>
            {AMENITIES.map((a) => (
              <SelectItem key={a.key} value={a.key}>
                {a.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label className="flex flex-col rounded-2xl px-4 py-2 transition-colors hover:bg-muted">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Бюджет до
        </span>
        <Select value={budget} onValueChange={setBudget}>
          <SelectTrigger className="h-8 border-0 p-0 text-base shadow-none focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Любой</SelectItem>
            {BUDGET_OPTIONS.map((p) => (
              <SelectItem key={p} value={String(p)}>
                {formatPrice(p)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <Button type="submit" size="xl" className="h-auto min-h-14">
        <Search /> Найти дом
      </Button>
    </form>
  );
}

function AiMatchTeaser() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  return (
    <section className="container-page mt-20 md:mt-28">
      <div className="grid gap-8 rounded-[2rem] bg-forest p-8 text-forest-foreground md:grid-cols-[1fr_1.2fr] md:p-14">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest opacity-80">
            <Sparkles className="size-4" aria-hidden /> Подбор с ИИ
          </p>
          <h2 className="mt-3 text-4xl md:text-5xl">
            Не знаете, что выбрать? <em>Просто опишите отдых</em>
          </h2>
          <p className="mt-4 max-w-md opacity-80">
            Повод, компания, бюджет и любимые развлечения — подберём дома из каталога и объясним,
            почему каждый подходит.
          </p>
        </div>
        <form
          className="flex flex-col gap-3 self-end rounded-3xl bg-card p-3 text-foreground shadow-lift"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ to: "/podbor", search: { q: text.trim() || undefined } });
          }}
        >
          <label htmlFor="home-match" className="sr-only">
            Опишите, какой отдых вы планируете
          </label>
          <Textarea
            id="home-match"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Например: выпускной на 20 человек, нужен бассейн и банкетный зал, недалеко от Москвы"
            className="resize-none border-0 bg-transparent text-base shadow-none focus-visible:ring-0 md:text-base"
          />
          <Button type="submit" size="lg" className="self-end">
            <Sparkles /> Подобрать дома
          </Button>
        </form>
      </div>
    </section>
  );
}

function Index() {
  const popular = filterHouses(HOUSES, { sort: "popular" }).slice(0, 6);
  const featuredAmenities = (["banya", "pool", "billiards", "banquet"] as const).map((key) => ({
    key,
    label: AMENITIES.find((a) => a.key === key)?.label ?? key,
    image: AMENITY_IMAGES[key],
    count: HOUSES.filter((h) => h.amenities.includes(key)).length,
  }));
  const otherAmenities = AMENITIES.filter(
    (a) => !featuredAmenities.some((f) => f.key === a.key),
  );

  return (
    <div className="min-h-screen">
      <section className="relative flex min-h-[92svh] flex-col">
        <img
          src={heroImg}
          alt="Деревянный дом с панорамными окнами в сосновом лесу"
          width={1920}
          height={1088}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <SiteHeader transparent />
        <div className="container-page relative z-10 mt-auto pb-10 pt-32 text-overlay-foreground md:pb-16">
          <p className="animate-rise text-xs font-medium uppercase tracking-[0.3em] opacity-90">
            Москва и Московская область
          </p>
          <h1 className="animate-rise mt-4 max-w-4xl text-5xl leading-[1.02] [animation-delay:100ms] sm:text-6xl md:text-7xl lg:text-8xl">
            Дома и коттеджи <em className="text-accent">для отдыха</em> за городом
          </h1>
          <p className="animate-rise mt-5 max-w-xl text-base opacity-90 [animation-delay:200ms] md:text-lg">
            Баня, бассейн, бильярд и банкетный зал — подберите дом под свою компанию.
          </p>
          <div className="animate-rise mt-8 max-w-4xl [animation-delay:300ms]">
            <HeroSearch />
          </div>
        </div>
      </section>

      <section className="container-page mt-20 md:mt-28">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Чем заняться
            </p>
            <h2 className="mt-2 text-4xl md:text-5xl">Развлечения прямо в доме</h2>
          </div>
          <p className="max-w-sm text-muted-foreground">
            Выберите, без чего не обойдётся ваш отдых, — покажем подходящие дома.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {featuredAmenities.map((a) => (
            <Link
              key={a.key}
              to="/catalog"
              search={{ amenities: [a.key] }}
              className="group relative aspect-[3/4] overflow-hidden rounded-3xl"
            >
              <img
                src={a.image}
                alt={a.label}
                loading="lazy"
                width={1280}
                height={896}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-card-overlay" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-overlay-foreground md:p-5">
                <AmenityIcon amenity={a.key} className="size-5" />
                <h3 className="mt-2 text-2xl md:text-3xl">{a.label}</h3>
                <p className="text-sm opacity-80">{a.count} домов</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {otherAmenities.map((a) => (
            <Link
              key={a.key}
              to="/catalog"
              search={{ amenities: [a.key] }}
              className="flex items-center gap-2 rounded-full border bg-card px-4 py-2.5 text-sm transition-colors hover:border-primary hover:text-primary"
            >
              <AmenityIcon amenity={a.key} className="size-4" />
              {a.label}
            </Link>
          ))}
        </div>
      </section>

      <AiMatchTeaser />

      <section className="container-page mt-20 md:mt-28">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Гостям нравится
            </p>
            <h2 className="mt-2 text-4xl md:text-5xl">Популярные дома</h2>
          </div>
          <Button asChild variant="outline" className="hidden sm:inline-flex">
            <Link to="/catalog">
              Весь каталог <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((h) => (
            <HouseCard key={h.id} house={h} />
          ))}
        </div>
        <Button asChild variant="outline" className="mt-8 w-full sm:hidden">
          <Link to="/catalog">
            Весь каталог <ArrowRight />
          </Link>
        </Button>
      </section>

      <section className="container-page mt-20 md:mt-28">
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-secondary p-8 text-secondary-foreground md:grid-cols-[1.3fr_1fr] md:p-14">
          <div>
            <h2 className="text-4xl md:text-5xl">
              Ищете дом поближе? <em>Посмотрите на карте</em>
            </h2>
            <p className="mt-4 max-w-md opacity-80">
              Все {HOUSES.length} домов на одной карте — от Серебряного Бора до берегов Рузы.
              Выбирайте по направлению и расстоянию от МКАД.
            </p>
          </div>
          <div className="md:justify-self-end">
            <Button asChild size="xl" variant="forest">
              <Link to="/catalog" search={{ view: "map" }}>
                <Map /> Открыть карту
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
