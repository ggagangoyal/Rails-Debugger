import { useState } from "react";
import { Link } from "wouter";
import { useListDeals, useGetStats } from "@workspace/api-client-react";
import { DealCard } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Layout } from "@/components/layout";
import { Flame, Clock, TrendingUp, Store as StoreIcon, Tag } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function Home() {
  const [sort, setSort] = useState<'hottest'|'newest'|'top'>('hottest');
  const { data: deals, isLoading } = useListDeals({ sort }, { query: { queryKey: ['deals', sort] } });
  const { data: stats } = useGetStats();

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight">Today's Best Deals</h1>
            <Tabs value={sort} onValueChange={(v: any) => setSort(v)} className="w-full sm:w-auto">
              <TabsList className="grid w-full grid-cols-3 sm:w-auto">
                <TabsTrigger value="hottest"><Flame className="w-4 h-4 mr-2" /> Hottest</TabsTrigger>
                <TabsTrigger value="newest"><Clock className="w-4 h-4 mr-2" /> Newest</TabsTrigger>
                <TabsTrigger value="top"><TrendingUp className="w-4 h-4 mr-2" /> Top</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-full h-40 rounded-xl border bg-card/50 flex p-4 gap-4 animate-pulse">
                  <div className="w-32 h-32 bg-muted rounded-lg shrink-0"></div>
                  <div className="flex-1 space-y-3 py-2">
                    <div className="h-6 bg-muted rounded w-3/4"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                    <div className="mt-auto h-8 bg-muted rounded w-1/4"></div>
                  </div>
                </div>
              ))
            ) : deals?.length === 0 ? (
              <div className="text-center py-20 bg-card rounded-xl border border-dashed">
                <h3 className="text-lg font-bold text-muted-foreground">No deals found</h3>
                <p className="text-muted-foreground mt-2">Check back later for more amazing offers.</p>
              </div>
            ) : (
              deals?.map((deal) => (
                <DealCard key={deal.id} deal={deal} />
              ))
            )}
          </div>
        </div>

        <div className="hidden lg:block space-y-6">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-primary">
                <Flame className="w-5 h-5" /> DealGuru Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium flex items-center gap-2"><Tag className="w-4 h-4" /> Total Deals</span>
                <span className="font-bold text-xl">{stats?.totalDeals || '--'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium flex items-center gap-2"><StoreIcon className="w-4 h-4" /> Active Stores</span>
                <span className="font-bold text-xl">{stats?.totalStores || '--'}</span>
              </div>
            </CardContent>
          </Card>

          {stats?.hotDeals && stats.hotDeals.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold">🔥 Trending Now</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.hotDeals.slice(0, 5).map(deal => (
                  <Link key={deal.id} href={`/deals/${deal.slug}`} className="flex items-start gap-3 group">
                    <div className="w-12 h-12 rounded bg-white border p-1 shrink-0 flex items-center justify-center">
                      {deal.imageUrl ? <img src={deal.imageUrl} alt="" className="max-w-full max-h-full object-contain" /> : <Tag className="text-muted" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate group-hover:text-primary transition-colors">{deal.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{deal.storeName}</p>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
