import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";

import { bookingRequestSchema, checkBooking, moscowToday } from "@/data/booking";
import { getHouse } from "@/data/houses";
import type { Database } from "@/integrations/supabase/types";

export type SubmitBookingResult = { ok: true; id: string } | { ok: false; error: string };

export const submitBookingRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => bookingRequestSchema.parse(input))
  .handler(async ({ data }): Promise<SubmitBookingResult> => {
    let house = getHouse(data.houseId);
    if (!house) {
      const { fetchApprovedHouse } = await import("@/lib/listings.server");
      house = (await fetchApprovedHouse(data.houseId)) ?? undefined;
    }
    const check = checkBooking(data, moscowToday(), house);
    if (!check.ok) return check;

    const url = process.env["SUPABASE_URL"]!;
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const supabase = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
            h.delete("Authorization");
          }
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });

    const id = crypto.randomUUID();
    const { error } = await supabase.from("booking_requests").insert({
      id,
      house_id: check.house.id,
      house_title: check.house.title,
      check_in: data.checkIn,
      check_out: data.checkOut,
      nights: check.nights,
      guests: data.guests,
      estimated_total: check.total,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      comment: data.comment || null,
    });
    if (error) {
      console.error("booking insert failed", error);
      return { ok: false, error: "Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам." };
    }
    return { ok: true, id };
  });
