import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { MyListings } from "@/components/owner/MyListings";
import { ListingForm } from "@/components/owner/ListingForm";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/owner")({
  head: () => ({
    meta: [
      { title: "Кабинет владельца — СнимиДом" },
      { name: "description", content: "Добавьте дом в СнимиДом: фотографии, цена, свободные даты и расположение." },
      { property: "og:title", content: "Кабинет владельца — СнимиДом" },
      { property: "og:description", content: "Размещение дома с ценой, свободными датами и координатами." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OwnerPage,
});

function OwnerPage() {
  const { user } = Route.useRouteContext();
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container-page py-10 md:py-14">
        <MyListings userId={user.id} />
        <h1 className="mb-8 text-4xl">Добавить дом</h1>
        {saved ? (
          <section role="status" className="space-y-4">
            <h2 className="text-2xl">Дом отправлен на проверку</h2>
            <p className="text-muted-foreground">После одобрения менеджером объявление появится в каталоге.</p>
            <Button onClick={() => setSaved(false)}>Добавить ещё один дом</Button>
          </section>
        ) : (
          <ListingForm userId={user.id} onSaved={() => {
            setSaved(true);
            void queryClient.invalidateQueries({ queryKey: ["owner", user.id, "listings"] });
          }} />
        )}
      </main>
    </div>
  );
}