import { describe, expect, it } from "vitest";

import { parseCatalogSearch } from "@/data/catalog-search";
import { HOUSES, filterHouses } from "@/data/houses";

describe("filterHouses", () => {
  it("keeps only houses that fit at least the requested number of guests", () => {
    const result = filterHouses(HOUSES, { guests: 20 });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((h) => h.guests >= 20)).toBe(true);
  });

  it("requires every selected amenity (bath house AND pool)", () => {
    const result = filterHouses(HOUSES, { amenities: ["banya", "pool"] });
    expect(result.map((h) => h.id)).toEqual(["kottedzh-pushkino"]);
  });

  it("treats the price as an inclusive per-night maximum", () => {
    const result = filterHouses(HOUSES, { price: 14000 });
    expect(result.map((h) => h.id).sort()).toEqual(["a-frame-na-ruze", "lesnoi-dom-chekhov"]);
  });

  it("filters by side of the world, including all its highways", () => {
    const result = filterHouses(HOUSES, { side: "Запад" });
    expect(result.length).toBeGreaterThan(0);
    expect(
      result.every((h) =>
        ["Новорижское шоссе", "Рублёво-Успенское шоссе", "Минское шоссе"].includes(h.direction),
      ),
    ).toBe(true);
  });

  it("sorts by price ascending", () => {
    const prices = filterHouses(HOUSES, { sort: "price-asc" }).map((h) => h.pricePerNight);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("narrows a side to its selected highway", () => {
    const search = parseCatalogSearch({ side: "Запад", direction: "Минское шоссе" });
    expect(filterHouses(HOUSES, search).map((h) => h.id)).toEqual(["a-frame-na-ruze"]);
  });
});

describe("parseCatalogSearch", () => {
  it("drops unknown amenities and invalid guest counts", () => {
    expect(parseCatalogSearch({ guests: "abc", amenities: ["pool", "spaceship"] })).toMatchObject({
      guests: undefined,
      amenities: ["pool"],
    });
  });
});
