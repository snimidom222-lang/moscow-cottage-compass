import { createClient } from "@supabase/supabase-js";

import type { House } from "@/data/houses";
import { listingToHouse, type ListingRow } from "@/data/listing";
import type { Database } from "@/integrations/supabase/types";

export const PHOTO_BUCKET = "house-photos";
const PHOTO_URL_TTL_S = 60 * 60 * 24;
const COLUMNS =
  "id, title, town, direction, distance_km, price_per_night, weekend_price_per_night, new_year_price, guests, bedrooms, area_m2, min_nights, amenities, description, lat, lng, photos, available_dates";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Visitor-level client: RLS only exposes approved houses and their photos. */
export function createPublicClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function toHouses(rows: ListingRow[]): Promise<House[]> {
  // Rows come from the visitor client, so only approved houses reach here; their photos are
  // signed with the server-only admin client because the bucket has no public read rule.
  const { supabaseAdmin: supabase } = await import("@/integrations/supabase/client.server");
  const paths = rows.flatMap((r) => r.photos);
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, PHOTO_URL_TTL_S);
    if (error) console.error("signing house photos failed", error);
    data?.forEach((d) => {
      if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
    });
  }
  return rows.map((r) => listingToHouse(r, r.photos.map((p) => urls.get(p) ?? "")));
}

/** Approved owner houses; an empty list (not an error) when the backend is unreachable. */
export async function fetchApprovedHouses(): Promise<House[]> {
  const { data, error } = await createPublicClient()
    .from("listings")
    .select(COLUMNS)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) {
    console.error("loading approved houses failed", error);
    return [];
  }
  return toHouses(data);
}

export async function fetchApprovedHouse(id: string): Promise<House | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await createPublicClient()
    .from("listings")
    .select(COLUMNS)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  if (error) console.error("loading house failed", error);
  if (!data) return null;
  const [house] = await toHouses([data]);
  return house ?? null;
}
