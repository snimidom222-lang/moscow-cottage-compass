import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import { AmenityIcon } from "@/components/site/AmenityIcon";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import type { CatalogSearch } from "@/data/catalog-search";
import {
  AMENITIES,
  DIRECTIONS,
  DISTANCE_MAX,
  DISTANCE_MIN,
  NEW_YEAR_PRICE_MAX,
  NEW_YEAR_PRICE_MIN,
  PRICE_MAX,
  PRICE_MIN,
  SIDES,
  directionSide,
  directionsOfSide,
  formatPrice,
  guestsWord,
  type AmenityKey,
  type Direction,
  type Side,
} from "@/data/houses";
import { cn } from "@/lib/utils";

const ANY_DIRECTION = "any";

export function CatalogFilters({
  search,
  onChange,
}: {
  search: CatalogSearch;
  onChange: (patch: Partial<CatalogSearch>) => void;
}) {
  const guests = search.guests ?? 1;
  const [price, setPrice] = useState(search.price ?? PRICE_MAX);
  useEffect(() => setPrice(search.price ?? PRICE_MAX), [search.price]);
  const [weekendPrice, setWeekendPrice] = useState(search.weekendPrice ?? PRICE_MAX);
  useEffect(() => setWeekendPrice(search.weekendPrice ?? PRICE_MAX), [search.weekendPrice]);
  const [newYearPrice, setNewYearPrice] = useState(search.newYearPrice ?? NEW_YEAR_PRICE_MAX);
  useEffect(() => setNewYearPrice(search.newYearPrice ?? NEW_YEAR_PRICE_MAX), [search.newYearPrice]);
  const [distance, setDistance] = useState(search.distance ?? DISTANCE_MAX);
  useEffect(() => setDistance(search.distance ?? DISTANCE_MAX), [search.distance]);
  const selected = search.amenities ?? [];

  const toggleAmenity = (key: AmenityKey) => {
    const next = selected.includes(key) ? selected.filter((a) => a !== key) : [...selected, key];
    onChange({ amenities: next.length ? next : undefined });
  };

  const hasFilters =
    !!search.guests ||
    !!search.price ||
    !!search.weekendPrice ||
    !!search.newYearPrice ||
    search.distance !== undefined ||
    selected.length > 0 ||
    !!search.direction ||
    !!search.side;

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Количество гостей
        </h3>
        <div className="mt-3 flex items-center justify-between rounded-2xl border bg-card p-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Меньше гостей"
            disabled={guests <= 1}
            onClick={() => onChange({ guests: guests - 1 > 1 ? guests - 1 : undefined })}
          >
            <Minus />
          </Button>
          <span className="text-base font-medium">
            {guests <= 1 ? "Любое" : `от ${guests} ${guestsWord(guests)}`}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Больше гостей"
            disabled={guests >= 30}
            onClick={() => onChange({ guests: guests + 1 })}
          >
            <Plus />
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[4, 8, 12, 20, 30].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChange({ guests: search.guests === n ? undefined : n })}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                search.guests === n
                  ? "border-forest bg-forest text-forest-foreground"
                  : "bg-card hover:border-forest/50",
              )}
            >
              {n}+
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Развлечения в доме
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {AMENITIES.map((a) => {
            const active = selected.includes(a.key);
            return (
              <button
                key={a.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleAmenity(a.key)}
                className={cn(
                  "flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-sm transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card hover:border-primary/50",
                )}
              >
                <AmenityIcon amenity={a.key} className="size-4 shrink-0" />
                {a.label}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Цена за сутки · будни <span className="whitespace-nowrap">(вс–чт)</span>
          </h3>
          <span className="shrink-0 whitespace-nowrap pl-2 text-sm font-medium">
            {price >= PRICE_MAX ? "Любая" : `до ${formatPrice(price)}`}
          </span>
        </div>
        <Slider
          className="mt-4"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={1000}
          value={[price]}
          onValueChange={(v) => setPrice(v[0] ?? PRICE_MAX)}
          onValueCommit={(v) => {
            const val = v[0] ?? PRICE_MAX;
            onChange({ price: val >= PRICE_MAX ? undefined : val });
          }}
          aria-label="Максимальная цена за сутки (будни)"
        />
      </section>

      <section>
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Цена за выходные (Пт–Вс)
          </h3>
          <span className="shrink-0 whitespace-nowrap pl-2 text-sm font-medium">
            {weekendPrice >= PRICE_MAX ? "Любая" : `до ${formatPrice(weekendPrice)}`}
          </span>
        </div>
        <Slider
          className="mt-4"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={1000}
          value={[weekendPrice]}
          onValueChange={(v) => setWeekendPrice(v[0] ?? PRICE_MAX)}
          onValueCommit={(v) => {
            const val = v[0] ?? PRICE_MAX;
            onChange({ weekendPrice: val >= PRICE_MAX ? undefined : val });
          }}
          aria-label="Максимальная цена за выходные"
        />
      </section>

      <section>
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Новый год <span className="whitespace-nowrap">(31.12–2.01)</span>
          </h3>
          <span className="shrink-0 whitespace-nowrap pl-2 text-sm font-medium">
            {newYearPrice >= NEW_YEAR_PRICE_MAX ? "Любая" : `до ${formatPrice(newYearPrice)}`}
          </span>
        </div>
        <Slider
          className="mt-4"
          min={NEW_YEAR_PRICE_MIN}
          max={NEW_YEAR_PRICE_MAX}
          step={1000}
          value={[newYearPrice]}
          onValueChange={(v) => setNewYearPrice(v[0] ?? NEW_YEAR_PRICE_MAX)}
          onValueCommit={(v) => {
            const val = v[0] ?? NEW_YEAR_PRICE_MAX;
            onChange({ newYearPrice: val >= NEW_YEAR_PRICE_MAX ? undefined : val });
          }}
          aria-label="Максимальная цена на Новый год (31.12–2.01)"
        />
      </section>

      <section>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Удалённость от МКАД
          </h3>
          <span className="shrink-0 whitespace-nowrap text-sm font-medium">
            {distance >= DISTANCE_MAX ? "Любая" : `до ${distance} км`}
          </span>
        </div>
        <Slider
          className="mt-4"
          min={DISTANCE_MIN}
          max={DISTANCE_MAX}
          step={5}
          value={[distance]}
          onValueChange={(v) => setDistance(v[0] ?? DISTANCE_MAX)}
          onValueCommit={(v) => {
            const val = v[0] ?? DISTANCE_MAX;
            onChange({ distance: val >= DISTANCE_MAX ? undefined : val });
          }}
          aria-label="Максимальная удалённость от МКАД"
        />
      </section>

      <section>
        <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Направление
        </h3>
        <Select
          value={search.side ?? ANY_DIRECTION}
          onValueChange={(v) => {
            const side = v === ANY_DIRECTION ? undefined : (v as Side);
            onChange({
              side,
              direction: !side || (search.direction && directionSide(search.direction) === side)
                ? search.direction
                : undefined,
            });
          }}
        >
          <SelectTrigger className="mt-3 h-11 w-full rounded-2xl bg-card" aria-label="Направление">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY_DIRECTION}>Все направления</SelectItem>
            {SIDES.map((side) => (
              <SelectItem key={side} value={side}>{side}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <section>
        <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Шоссе
        </h3>
        <Select
          value={search.direction ?? ANY_DIRECTION}
          onValueChange={(v) => onChange({ direction: v === ANY_DIRECTION ? undefined : (v as Direction) })}
        >
          <SelectTrigger className="mt-3 h-11 w-full rounded-2xl bg-card" aria-label="Шоссе">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY_DIRECTION}>Все шоссе</SelectItem>
            {(search.side ? directionsOfSide(search.side) : DIRECTIONS).map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      {hasFilters && (
        <Button
          variant="outline"
          onClick={() =>
            onChange({ guests: undefined, price: undefined, weekendPrice: undefined, newYearPrice: undefined, distance: undefined, amenities: undefined, direction: undefined, side: undefined })
          }
        >
          <RotateCcw /> Сбросить фильтры
        </Button>
      )}
    </div>
  );
}
