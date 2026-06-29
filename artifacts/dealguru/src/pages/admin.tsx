import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  useListAdminDeals,
  useUpdateDealStatus,
  useListUsers,
  useUpdateUserRole,
  getListAdminDealsQueryKey,
  getListUsersQueryKey,
  useListCashbackEntries,
  useUpdateCashbackEntry,
  getListCashbackEntriesQueryKey,
  getGetCashbackSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  User,
  ExternalLink,
  RefreshCw,
  Users,
  Store,
  Wallet,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DEAL_STATUS_CONFIG = {
  pending:  { label: "Pending",  color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Clock },
  approved: { label: "Approved", color: "bg-green-100 text-green-800 border-green-200",   icon: CheckCircle2 },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-800 border-red-200",         icon: XCircle },
} as const;

const CASHBACK_STATUS_CONFIG = {
  pending:   { label: "Pending",   color: "bg-yellow-100 text-yellow-700" },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-700" },
  paid:      { label: "Paid",      color: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700" },
} as const;

function StatusPill({ status }: { status: string }) {
  const cfg = DEAL_STATUS_CONFIG[status as keyof typeof DEAL_STATUS_CONFIG];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.color}`}>
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

function DealsQueue() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");

  const queryParams = filter === "all" ? {} : { status: filter };
  const { data: deals, isLoading } = useListAdminDeals(queryParams, {
    query: { queryKey: ["adminDeals", filter] },
  });
  const updateStatus = useUpdateDealStatus();

  const handleStatus = (id: number, status: "approved" | "rejected" | "pending") => {
    updateStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListAdminDealsQueryKey() });
          toast({ title: `Deal ${status}!` });
        },
      }
    );
  };

  const pendingCount = deals?.filter(d => d.status === "pending").length ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["pending", "approved", "rejected", "all"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`text-sm px-3 py-1 rounded-full border font-medium transition-colors ${
              filter === s
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary hover:text-primary"
            }`}
          >
            {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            {s === "pending" && pendingCount > 0 && filter !== "pending" && (
              <span className="ml-1.5 bg-yellow-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : !deals?.length ? (
        <div className="text-center py-16 bg-card rounded-xl border border-dashed">
          <CheckCircle2 className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-muted-foreground font-medium">No deals in this category</p>
        </div>
      ) : (
        <div className="space-y-3">
          {deals.map((deal) => (
            <Card key={deal.id} className="border shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold truncate">{deal.title}</span>
                      <StatusPill status={deal.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {deal.storeName && <span className="font-medium text-foreground/70">{deal.storeName}</span>}
                      {deal.categoryName && <span>{deal.categoryName}</span>}
                      {deal.couponCode && (
                        <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{deal.couponCode}</span>
                      )}
                      {deal.submitterUsername && (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" /> {deal.submitterUsername}
                        </span>
                      )}
                      {deal.url && (
                        <a href={deal.url} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-0.5 hover:text-primary transition-colors">
                          <ExternalLink className="w-3 h-3" /> View
                        </a>
                      )}
                    </div>
                    {deal.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">{deal.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {deal.status !== "approved" && (
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white rounded-full h-8 px-3 text-xs"
                        onClick={() => handleStatus(deal.id, "approved")}
                        disabled={updateStatus.isPending}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve
                      </Button>
                    )}
                    {deal.status !== "rejected" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-200 text-red-600 hover:bg-red-50 rounded-full h-8 px-3 text-xs"
                        onClick={() => handleStatus(deal.id, "rejected")}
                        disabled={updateStatus.isPending}
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                    )}
                    {deal.status !== "pending" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground hover:text-yellow-600 rounded-full h-8 px-3 text-xs"
                        onClick={() => handleStatus(deal.id, "pending")}
                        disabled={updateStatus.isPending}
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1" /> Re-queue
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function UsersPanel() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const { data: users, isLoading } = useListUsers();
  const updateRole = useUpdateUserRole();

  const handleToggleRole = (id: number, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    updateRole.mutate(
      { id, data: { role: newRole } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListUsersQueryKey() });
          toast({ title: `User role updated to ${newRole}` });
        },
      }
    );
  };

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      ) : !users?.length ? (
        <div className="text-center py-12 bg-card rounded-xl border border-dashed">
          <Users className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-muted-foreground">No users registered yet</p>
        </div>
      ) : (
        users.map((u) => (
          <Card key={u.id} className="border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm font-bold ${
                  u.role === "admin" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                }`}>
                  {u.username.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm truncate">{u.username}</span>
                    {u.role === "admin" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3" /> Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted border px-2 py-0.5 rounded-full">
                        <User className="w-3 h-3" /> User
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                </div>
              </div>
              {u.id !== currentUser?.id && (
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 rounded-full h-8 text-xs"
                  onClick={() => handleToggleRole(u.id, u.role)}
                  disabled={updateRole.isPending}
                >
                  {u.role === "admin" ? "Demote to User" : "Make Admin"}
                </Button>
              )}
              {u.id === currentUser?.id && (
                <span className="text-xs text-muted-foreground italic shrink-0">You</span>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

function CashbackPanel() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: entries, isLoading } = useListCashbackEntries({}, {
    query: { queryKey: ["adminCashback", "all"] },
  });
  const updateEntry = useUpdateCashbackEntry();

  const handleStatus = (id: number, status: string) => {
    updateEntry.mutate(
      { id, data: { status: status as any } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListCashbackEntriesQueryKey() });
          qc.invalidateQueries({ queryKey: getGetCashbackSummaryQueryKey() });
          toast({ title: `Cashback entry marked as ${status}` });
        },
      }
    );
  };

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      ) : !entries?.length ? (
        <div className="text-center py-12 bg-card rounded-xl border border-dashed">
          <Wallet className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-muted-foreground">No cashback entries yet</p>
        </div>
      ) : (
        entries.map((e) => {
          const cfg = CASHBACK_STATUS_CONFIG[e.status as keyof typeof CASHBACK_STATUS_CONFIG];
          return (
            <Card key={e.id} className="border shadow-sm">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm truncate">{e.dealTitle}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg?.color ?? ""}`}>
                        {cfg?.label ?? e.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span>{e.storeName}</span>
                      <span>Order: ₹{parseFloat(e.orderAmount).toLocaleString("en-IN")}</span>
                      <span className="font-semibold text-green-600">
                        +₹{parseFloat(e.cashbackAmount).toLocaleString("en-IN")} cashback
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {e.status === "pending" && (
                      <>
                        <Button size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full h-7 px-3 text-xs"
                          onClick={() => handleStatus(e.id, "confirmed")}
                          disabled={updateEntry.isPending}>
                          Confirm
                        </Button>
                        <Button size="sm" variant="outline"
                          className="border-red-200 text-red-600 hover:bg-red-50 rounded-full h-7 px-3 text-xs"
                          onClick={() => handleStatus(e.id, "cancelled")}
                          disabled={updateEntry.isPending}>
                          Cancel
                        </Button>
                      </>
                    )}
                    {e.status === "confirmed" && (
                      <Button size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white rounded-full h-7 px-3 text-xs"
                        onClick={() => handleStatus(e.id, "paid")}
                        disabled={updateEntry.isPending}>
                        Mark Paid
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}

export default function AdminPanel() {
  const { user, isAdmin, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      setLocation("/login");
    }
  }, [isLoading, user, isAdmin, setLocation]);

  if (isLoading || !user || !isAdmin) {
    return (
      <Layout>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">Manage deals, users, and cashback entries.</p>
          </div>
        </div>

        <Tabs defaultValue="deals">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="deals" className="flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5" /> Deals
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Users
            </TabsTrigger>
            <TabsTrigger value="cashback" className="flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" /> Cashback
            </TabsTrigger>
          </TabsList>

          <TabsContent value="deals" className="pt-4">
            <DealsQueue />
          </TabsContent>
          <TabsContent value="users" className="pt-4">
            <UsersPanel />
          </TabsContent>
          <TabsContent value="cashback" className="pt-4">
            <CashbackPanel />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
