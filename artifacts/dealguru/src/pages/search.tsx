import { useListDeals } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { DealCard } from "@/components/shared";

export default function SearchResults() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const q = searchParams.get('q') || '';

  const { data: deals, isLoading } = useListDeals(
    { q },
    { query: { enabled: !!q, queryKey: ['search', q] } }
  );

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Search Results</h1>
          <p className="text-muted-foreground text-lg">Showing results for <span className="font-bold text-foreground">"{q}"</span></p>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-40 bg-muted animate-pulse rounded-xl" />
            ))
          ) : deals?.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-xl border border-dashed">
              <h3 className="text-lg font-bold text-muted-foreground">No deals found</h3>
              <p className="text-muted-foreground mt-2">Try adjusting your search terms.</p>
            </div>
          ) : (
            deals?.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
