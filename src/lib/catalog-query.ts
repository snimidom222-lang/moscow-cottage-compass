import { queryOptions } from "@tanstack/react-query";

import { getCatalogHouse, getCatalogHouses } from "@/lib/listings.functions";

export const catalogHousesQuery = queryOptions({
  queryKey: ["catalog-houses"],
  queryFn: () => getCatalogHouses(),
  staleTime: 60_000,
});

export const catalogHouseQuery = (id: string) =>
  queryOptions({
    queryKey: ["catalog-house", id],
    queryFn: () => getCatalogHouse({ data: { id } }),
    staleTime: 60_000,
  });
