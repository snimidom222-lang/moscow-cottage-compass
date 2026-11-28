import { useSuspenseQuery } from "@tanstack/react-query";
import { ClientOnly, Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, BedDouble, CalendarDays, MapPin, Ruler, Star, Users } from "lucide-react";

import { AmenityIcon } from "@/components/site/AmenityIcon";
import { BookingForm } from "@/components/site/BookingForm";
import { HouseCard } from "@/components/site/HouseCard";
import { HousesMap } from "@/components/site/HousesMap";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { amenityLabel, formatPrice, guestsWord } from "@/data/houses";
import { catalogHouseQuery, catalogHousesQuery } from "@/lib/catalog-query";

export const Route = createFileRoute("/houses/$id")({
  loader: async ({ context, params }) => {
    const [house] = await Promise.all([
      context.queryClient.ensureQueryData(catalogHouseQuery(params.id)),
      context.queryClient.ensureQueryData(catalogHousesQuery),
    ]);
    if (!house) throw notFound();
    return { house };
  },
  head: ({ loaderData }) => {
    const house = loaderData?.house;
    if (!house) {
      return { meta: [{ title: "Дом не найден — Загородом" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${house.title}, ${house.town} — аренда за ${formatPrice(house.pricePerNight)} в сутки`;
    const description = `${house.title}: до ${house.guests} гостей, ${house.bedrooms} спальни, ${house.amenities
      .map(amenityLabel)
      .join(", ")
      .toLowerCase()}. ${house.direction}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: HouseNotFound,
  component: HousePage,
});

function HouseNotFound() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="container-page py-24 text-center">
        <h1 className="text-5xl">Дом не найден</h1>
        <p className="mt-3 text-muted-foreground">Возможно, объявление снято с публикации.</p>
        <Button asChild className="mt-8">
          <Link to="/catalog">Перейти в каталог</Link>
        </Button>
      </div>
    </div>
  );
}

function HousePage() {
  const { house } = Route.useLoaderData();
  const { data: allHouses } = useSuspenseQuery(catalogHousesQuery);
  const similar = allHouses.filter(
    (h) => h.id !== house.id && h.amenities.some((a) => house.amenities.includes(a)),
  ).slice(0, 3);
  const [main, ...rest] = house.images;

  const facts = [
    { Icon: Users, label: `до ${house.guests} ${guestsWord(house.guests)}` },
    { Icon: BedDouble, label: `${house.bedrooms} спальни` },
    { Icon: Ruler, label: `${house.areaM2} м²` },
    {
      Icon: MapPin,
      label: house.distanceKm > 0 ? `${house.distanceKm} км от МКАД` : "В черте Москвы",
    },
  ];

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container-page pt-6 md:pt-10">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden /> Каталог
        </Link>

        <div className="mt-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4" aria-hidden /> {house.town} · {house.direction}
            </p>
            <h1 className="mt-2 text-4xl leading-tight md:text-6xl">{house.title}</h1>
          </div>
          <p className="flex items-center gap-1.5 text-sm">
            <Star className="size-4 fill-primary text-primary" aria-hidden />
            {house.rating === null ? (
              <span className="font-semibold">Новый дом</span>
            ) : (
              <>
                <span className="font-semibold">{house.rating.toFixed(1)}</span>
                <span className="text-muted-foreground">· {house.reviews} отзывов</span>
              </>
            )}
          </p>
        </div>

        <div className="mt-6 grid gap-3 md:h-[560px] md:grid-cols-[2fr_1fr] md:grid-rows-2">
          <img
            src={main}
            alt={house.title}
            width={1280}
            height={896}
            className="aspect-[4/3] w-full rounded-3xl object-cover md:row-span-2 md:aspect-auto md:h-full"
          />
          {rest.map((src, i) => (
            <img
              key={src + i}
              src={src}
              alt={`${house.title} — фото ${i + 2}`}
              loading="lazy"
              width={1280}
              height={896}
              className="hidden h-full min-h-0 w-full rounded-3xl object-cover md:block"
            />
          ))}
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map(({ Icon, label }) => (
                <div key={label} className="rounded-2xl bg-muted p-4">
                  <Icon className="size-5 text-primary" aria-hidden />
                  <p className="mt-2 text-sm font-medium">{label}</p>
                </div>
              ))}
            </div>

            <section className="mt-10">
              <h2 className="text-3xl">О доме</h2>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">{house.description}</p>
            </section>

            <section className="mt-10">
              <h2 className="text-3xl">Развлечения</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {house.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-3 rounded-2xl border bg-card p-4">
                    <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <AmenityIcon amenity={a} className="size-5" />
                    </span>
                    <span className="font-medium">{amenityLabel(a)}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-10">
              <h2 className="text-3xl">Где находится</h2>
              <p className="mt-2 text-muted-foreground">
                {house.town}, {house.direction}
                {house.distanceKm > 0 && `, ${house.distanceKm} км от МКАД`}. Точный адрес сообщим
                после подтверждения брони.
              </p>
              {house.lat !== null && house.lng !== null && (
                <ClientOnly fallback={<div className="mt-4 h-80 rounded-3xl bg-muted" />}>
                  <HousesMap houses={[house]} zoom={10} className="mt-4 h-80" />
                </ClientOnly>
              )}
            </section>
          </div>

          <aside id="booking" className="scroll-mt-24">
            <div className="rounded-3xl bg-card p-6 shadow-lift">
              <p className="text-sm text-muted-foreground">Стоимость</p>
              <p className="mt-1 font-display text-4xl">
                {formatPrice(house.pricePerNight)}
                <span className="font-sans text-base text-muted-foreground"> / сутки</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Выходные (пт–вс): {formatPrice(house.weekendPricePerNight ?? house.pricePerNight)} / сутки
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CalendarDays className="size-4 text-primary" aria-hidden />
                  Минимум {house.minNights} {house.minNights === 1 ? "сутки" : "суток"}
                </li>
                <li className="flex items-center gap-2">
                  <Users className="size-4 text-primary" aria-hidden />
                  До {house.guests} {guestsWord(house.guests)}
                </li>
              </ul>
              <div className="mt-6 border-t pt-6">
                <h2 className="mb-4 text-2xl">Заявка на бронь</h2>
                <BookingForm house={house} />
              </div>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-20">
            <h2 className="text-4xl">Похожие дома</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((h) => (
                <HouseCard key={h.id} house={h} />
              ))}
            </div>
          </section>
        )}
      </main>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
        <p className="font-display text-2xl">
          {formatPrice(house.pricePerNight)}
          <span className="font-sans text-sm text-muted-foreground"> / сутки</span>
        </p>
        <Button asChild>
          <a href="#booking">Выбрать даты</a>
        </Button>
      </div>
      <div className="pb-20 lg:pb-0">
        <SiteFooter />
      </div>
    </div>
  );
}
