import { queryOptions } from "@tanstack/react-query";

import type { ListingRow, ListingStatus } from "@/data/listing";
import { supabase } from "@/integrations/supabase/client";

// Browser-side reads/writes for the owner's own houses; RLS limits them to the signed-in owner.
export const PHOTO_BUCKET = "house-photos";

export interface OwnerListing extends ListingRow {
  status: ListingStatus;
  moderation_note: string | null;
  updated_at: string;
}

const COLUMNS =
  "id, status, moderation_note, updated_at, title, town, direction, distance_km, price_per_night, weekend_price_per_night, guests, bedrooms, area_m2, min_nights, amenities, description, lat, lng, photos, available_dates";

export const myListingsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["owner", userId, "listings"],
    queryFn: async (): Promise<OwnerListing[]> => {
      const { data, error } = await supabase
        .from("listings")
        .select(COLUMNS)
        .eq("owner_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw new Error("Не удалось загрузить ваши дома");
      return data as OwnerListing[];
    },
  });

export const myListingQuery = (userId: string, id: string) =>
  queryOptions({
    queryKey: ["owner", userId, "listing", id],
    queryFn: async (): Promise<OwnerListing | null> => {
      const { data, error } = await supabase
        .from("listings")
        .select(COLUMNS)
        .eq("owner_id", userId)
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error("Не удалось загрузить дом");
      return (data as OwnerListing | null) ?? null;
    },
  });

export const myProfileQuery = (userId: string) =>
  queryOptions({
    queryKey: ["owner", userId, "profile"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("name, phone").eq("id", userId).maybeSingle();
      return data ?? { name: "", phone: "" };
    },
  });

export const photoUrlsQuery = (paths: string[]) =>
  queryOptions({
    queryKey: ["owner-photo-urls", paths],
    queryFn: async (): Promise<Record<string, string>> => {
      if (!paths.length) return {};
      const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 60 * 60);
      const out: Record<string, string> = {};
      data?.forEach((d) => {
        if (d.path && d.signedUrl) out[d.path] = d.signedUrl;
      });
      return out;
    },
    staleTime: 30 * 60 * 1000,
  });

export async function uploadPhoto(userId: string, file: File): Promise<string> {
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Не удалось загрузить фото");
  return path;
}

export async function removePhotos(paths: string[]) {
  if (paths.length) await supabase.storage.from(PHOTO_BUCKET).remove(paths);
}
