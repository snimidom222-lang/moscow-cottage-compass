import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { matchQuerySchema } from "@/data/house-match";

export const matchHouses = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => matchQuerySchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) {
      console.error("LOVABLE_API_KEY is not configured");
      return { ok: false as const, error: "Подбор временно недоступен. Попробуйте позже." };
    }
    const { matchHousesWithAi } = await import("@/lib/ai/house-match.server");
    return matchHousesWithAi(data.query, apiKey, getRequest().signal);
  });
