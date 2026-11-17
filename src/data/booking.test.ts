import { describe, expect, it } from "vitest";

import { checkBooking, moscowToday, nightsBetween } from "@/data/booking";
import { HOUSES } from "@/data/houses";

const house = HOUSES.find((h) => h.minNights >= 2)!;
const base = { houseId: house.id, guests: 2 };

describe("booking request rules", () => {
  it("uses the Moscow calendar date (UTC+3) for 'today'", () => {
    expect(moscowToday(new Date("2026-11-16T22:30:00Z"))).toBe("2026-11-17");
  });

  it("counts nights as check-out minus check-in", () => {
    expect(nightsBetween("2026-12-30", "2027-01-02")).toBe(3);
  });

  it("rejects a check-in date in the past", () => {
    const r = checkBooking({ ...base, checkIn: "2026-11-15", checkOut: "2026-11-20" }, "2026-11-16", house);
    expect(r.ok).toBe(false);
  });

  it("rejects check-out on or before check-in", () => {
    const r = checkBooking({ ...base, checkIn: "2026-11-20", checkOut: "2026-11-20" }, "2026-11-16", house);
    expect(r.ok).toBe(false);
  });

  it("enforces the house's minimum number of nights", () => {
    const short = checkBooking(
      { ...base, checkIn: "2026-11-20", checkOut: "2026-11-21" },
      "2026-11-16",
      house,
    );
    expect(short.ok).toBe(false);
  });

  it("rejects more guests than the house fits", () => {
    const r = checkBooking(
      { ...base, guests: house.guests + 1, checkIn: "2026-11-20", checkOut: "2026-11-25" },
      "2026-11-16",
      house,
    );
    expect(r.ok).toBe(false);
  });

  it("estimates the total as nights × price per night", () => {
    const r = checkBooking({ ...base, checkIn: "2026-11-20", checkOut: "2026-11-25" }, "2026-11-16", house);
    expect(r).toMatchObject({ ok: true, nights: 5, total: house.pricePerNight * 5 });
  });

  it("only allows nights the owner marked as free (check-out day may be busy)", () => {
    const owned = { ...house, minNights: 1, availableDates: ["2026-11-20", "2026-11-21"] };
    const ok = checkBooking({ ...base, checkIn: "2026-11-20", checkOut: "2026-11-22" }, "2026-11-16", owned);
    expect(ok.ok).toBe(true);
    const busy = checkBooking({ ...base, checkIn: "2026-11-21", checkOut: "2026-11-23" }, "2026-11-16", owned);
    expect(busy.ok).toBe(false);
  });
});
