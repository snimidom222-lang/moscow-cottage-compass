import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { getHouse, mergeCatalog, type House } from "@/data/houses";

export const getCatalogHouses = createServerFn({ method: "GET" }).handler(async (): Promise<House[]> => {
  const { fetchApprovedHouses } = await import("@/lib/listings.server");
  return mergeCatalog(await fetchApprovedHouses());
});

export const getCatalogHouse = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().min(1).max(100) }).parse(input))
  .handler(async ({ data }): Promise<House | null> => {
    const example = getHouse(data.id);
    if (example) return example;
    const { fetchApprovedHouse } = await import("@/lib/listings.server");
    return fetchApprovedHouse(data.id);
  });
