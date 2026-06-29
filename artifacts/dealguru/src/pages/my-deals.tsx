import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Layout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Clock, ExternalLink, PlusCircle, Tag } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface MyDeal {
  id: number;
  title: string;
  slug: string;
  status: "pending" | "approved" | "rejected";
  url: string | null;
  couponCode: string | null;
  dealPrice: number | null;
  storeName: string | null;
  categoryName: string | null;
  createdAt: string;
}

const STATUS_CONFIG = {
  pending: {
    label: "Pending Review",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    icon: Clock,
    tip: "An admin will review this shortly.",
  },
  approved: {
    label: "Approved",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle2,
    tip: "Your deal is live!",
  },
  rejected: {
    label: "Rejected",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: XCircle,
    tip: "This deal was not approved.",
  },
};

export default function MyDeals() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !user) setLocation("/login");
  }, [authLoading, user, setLocation]);

  const { data: deals, isLoading } = useQuery<MyDeal[]>({
    queryKey: ["myDeals", user?.id],
    queryFn: async () => {
      const r = await fetch("/api/my-deals", { credentials: "include" });
      if (!r.ok) throw new Error("Failed to fetch");
      return r.json();
    },
    enabled: !!user,
  });

  if (authLoading || !user) {
    return (
      <Layout>
        <div className="space-y-4 max-w-3xl mx-auto">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">My Submissions</h1>
            <p className="text-muted-foreground mt-1">Track the deals you've submitted to DealGuru.</p>
          </div>
          <Button asChild className="rounded-full font-bold gap-2">
            <Link href="/submit">
              <PlusCircle className="w-4 h-4" /> Submit a Deal
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
          </div>
        ) : !deals?.length ? (
          <div className="text-center py-20 bg-card rounded-2xl border border-dashed">
            <Tag className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-bold mb-2">No deals yet</h2>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              You haven't submitted any deals. Found a great offer? Share it with the community!
            </p>
            <Button asChild className="rounded-full font-bold gap-2">
              <Link href="/submit">
                <PlusCircle className="w-4 h-4" /> Submit Your First Deal
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {deals.map((deal) => {
              const cfg = STATUS_CONFIG[deal.status];
              const Icon = cfg.icon;
              return (
                <Card key={deal.id} className="border shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold truncate max-w-[400px]">{deal.title}</span>
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.color}`}>
                            <Icon className="w-3 h-3" />
                            {cfg.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          {deal.storeName && <span className="font-medium text-foreground/70">{deal.storeName}</span>}
                          {deal.categoryName && <span>{deal.categoryName}</span>}
                          {deal.dealPrice && (
                            <span className="font-semibold text-primary">₹{deal.dealPrice.toLocaleString("en-IN")}</span>
                          )}
                          {deal.couponCode && (
                            <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{deal.couponCode}</span>
                          )}
                          <span>{new Date(deal.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                        </div>
                        <p className="text-xs text-muted-foreground italic">{cfg.tip}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {deal.status === "approved" && (
                          <Button asChild size="sm" variant="outline" className="rounded-full h-8 text-xs gap-1">
                            <Link href={`/deals/${deal.slug}`}>
                              <ExternalLink className="w-3 h-3" /> View Live
                            </Link>
                          </Button>
                        )}
                        {deal.url && (
                          <Button asChild size="sm" variant="ghost" className="rounded-full h-8 text-xs gap-1 text-muted-foreground">
                            <a href={deal.url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-3 h-3" /> Source
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
