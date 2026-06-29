import { useListStores, useGetStore } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Link, useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Store as StoreIcon, ExternalLink } from "lucide-react";
import { DealCard } from "@/components/shared";
import { Button } from "@/components/ui/button";

export function StoresList() {
  const { data: stores, isLoading } = useListStores();

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="text-3xl font-extrabold tracking-tight">All Stores</h1>
        
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {stores?.map((store) => (
              <Link key={store.id} href={`/stores/${store.slug}`}>
                <Card className="hover:border-primary/50 transition-colors h-full hover:shadow-md cursor-pointer group">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full gap-3">
                    <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center p-2 group-hover:bg-white group-hover:shadow-sm transition-all">
                      {store.logoUrl ? (
                        <img src={store.logoUrl} alt={store.name} className="max-w-full max-h-full object-contain" />
                      ) : (
                        <StoreIcon className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold group-hover:text-primary transition-colors">{store.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{store.dealsCount} Deals</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

export function StoreDetail() {
  const { slug } = useParams();
  const { data: store, isLoading } = useGetStore(slug as string, {
    query: { enabled: !!slug, queryKey: ["getStore", slug] }
  });

  if (isLoading) return <Layout><div className="animate-pulse h-96 bg-muted rounded-xl max-w-4xl mx-auto" /></Layout>;
  if (!store) return <Layout><div className="text-center py-20">Store not found</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-card border rounded-2xl p-8 flex flex-col md:flex-row items-center md:items-start gap-6 shadow-sm">
          <div className="w-32 h-32 rounded-xl bg-white border p-4 shrink-0 flex items-center justify-center">
            {store.logoUrl ? (
              <img src={store.logoUrl} alt={store.name} className="max-w-full max-h-full object-contain" />
            ) : (
              <StoreIcon className="w-12 h-12 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-extrabold mb-2">{store.name}</h1>
            {store.description && <p className="text-muted-foreground mb-4">{store.description}</p>}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <span className="font-bold bg-muted px-3 py-1 rounded-full text-sm">{store.dealsCount} Deals</span>
              {store.websiteUrl && (
                <Button variant="outline" size="sm" asChild className="rounded-full">
                  <a href={store.websiteUrl} target="_blank" rel="noreferrer">
                    Visit Store <ExternalLink className="w-3 h-3 ml-2" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Active Deals</h2>
          {store.deals?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border border-dashed rounded-xl bg-card">No deals found for this store.</div>
          ) : (
            store.deals?.map(deal => <DealCard key={deal.id} deal={deal} />)
          )}
        </div>
      </div>
    </Layout>
  );
}
