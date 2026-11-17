import { describe, expect, it } from "vitest";

import { formToRow, listingFormSchema, listingToHouse, type ListingForm } from "@/data/listing";

const valid: ListingForm = {
  title: "Дом у пруда",
  town: "Истра",
  direction: "Новорижское шоссе",
  distanceKm: 40,
  pricePerNight: 15000,
  guests: 6,
  bedrooms: 2,
  areaM2: 120,
  minNights: 1,
  amenities: ["banya"],
  description: "Уютный дом у пруда с баней на дровах и большой террасой.",
  lat: null,
  lng: null,
  photos: ["owner/1.jpg"],
  availableDates: ["2026-12-01"],
};

describe("owner house form", () => {
  it("requires a price, guest count, at least one photo and one free day", () => {
    expect(listingFormSchema.safeParse(valid).success).toBe(true);
    expect(listingFormSchema.safeParse({ ...valid, pricePerNight: Number.NaN }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, guests: 0 }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, photos: [] }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, availableDates: [] }).success).toBe(false);
  });

  it("stores free days once each, in date order", () => {
    const row = formToRow({ ...valid, availableDates: ["2026-12-03", "2026-12-01", "2026-12-03"] });
    expect(row.available_dates).toEqual(["2026-12-01", "2026-12-03"]);
  });

  it("shows an owner house in the catalog with its free days and no rating yet", () => {
    const house = listingToHouse(
      { id: "x", ...formToRow(valid) },
      ["https://example.test/1.jpg"],
    );
    expect(house).toMatchObject({ rating: null, availableDates: ["2026-12-01"], pricePerNight: 15000 });
  });
});
