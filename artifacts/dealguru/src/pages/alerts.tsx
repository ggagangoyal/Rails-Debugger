import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  useListPriceAlerts,
  useCreatePriceAlert,
  useUpdatePriceAlert,
  useDeletePriceAlert,
  useListStores,
  getListPriceAlertsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BellOff,
  BellRing,
  PlusCircle,
  Trash2,
  Pencil,
  IndianRupee,
  ExternalLink,
  CheckCircle2,
  Target,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function formatRupees(val: string | null | undefined) {
  if (!val) return null;
  const n = parseFloat(val);
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function SavingsBadge({ current, target }: { current: string | null | undefined; target: string }) {
  if (!current) return null;
  const cur = parseFloat(current);
  const tgt = parseFloat(target);
  if (isNaN(cur) || isNaN(tgt) || cur <= 0) return null;
  const pct = Math.round(((cur - tgt) / cur) * 100);
  if (pct <= 0) return (
    <span className="text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
      Already at target!
    </span>
  );
  return (
    <span className="text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">
      {pct}% drop needed
    </span>
  );
}

const EMPTY_FORM = {
  productName: "",
  productUrl: "",
  storeName: "",
  currentPrice: "",
  targetPrice: "",
  originalPrice: "",
  notes: "",
};

function AlertForm({
  initial,
  onSubmit,
  onClose,
  isPending,
}: {
  initial?: typeof EMPTY_FORM;
  onSubmit: (data: typeof EMPTY_FORM) => void;
  onClose: () => void;
  isPending: boolean;
}) {
  const { data: stores } = useListStores();
  const [form, setForm] = useState(initial ?? EMPTY_FORM);
  const set = (k: keyof typeof EMPTY_FORM, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  const savingsAmt =
    form.currentPrice && form.targetPrice
      ? parseFloat(form.currentPrice) - parseFloat(form.targetPrice)
      : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className="space-y-3">
        <div>
          <Label>Product Name</Label>
          <Input
            required
            placeholder="e.g. Samsung 65-inch QLED TV"
            value={form.productName}
            onChange={(e) => set("productName", e.target.value)}
          />
        </div>

        <div>
          <Label>Product URL (optional)</Label>
          <Input
            type="url"
            placeholder="https://amazon.in/..."
            value={form.productUrl}
            onChange={(e) => set("productUrl", e.target.value)}
          />
        </div>

        <div>
          <Label>Store (optional)</Label>
          <Select
            value={form.storeName}
            onValueChange={(v) => set("storeName", v === "__none__" ? "" : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select store" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">Any / Not sure</SelectItem>
              {stores?.map((s) => (
                <SelectItem key={s.id} value={s.name}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Current Price (₹)</Label>
            <Input
              type="number"
              min="0"
              step="1"
              placeholder="89999"
              value={form.currentPrice}
              onChange={(e) => set("currentPrice", e.target.value)}
            />
          </div>
          <div>
            <Label>Original / MRP (₹)</Label>
            <Input
              type="number"
              min="0"
              step="1"
              placeholder="109999"
              value={form.originalPrice}
              onChange={(e) => set("originalPrice", e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label>My Target Price (₹)</Label>
          <Input
            required
            type="number"
            min="0"
            step="1"
            placeholder="74999"
            value={form.targetPrice}
            onChange={(e) => set("targetPrice", e.target.value)}
          />
          {savingsAmt !== null && savingsAmt > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Alert fires when price drops by{" "}
              <span className="font-semibold text-primary">
                ₹{savingsAmt.toLocaleString("en-IN")}
              </span>{" "}
              or more.
            </p>
          )}
        </div>

        <div>
          <Label>Notes (optional)</Label>
          <Input
            placeholder="Why you want this, deal history, etc."
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Set Alert"}
        </Button>
      </div>
    </form>
  );
}

export default function PriceAlerts() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState<"all" | "active" | "triggered">("all");
  const [addOpen, setAddOpen] = useState(false);
  const [editAlert, setEditAlert] = useState<any>(null);
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) setLocation("/login");
  }, [authLoading, user, setLocation]);

  if (authLoading || !user) {
    return (
      <Layout>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      </Layout>
    );
  }

  const queryParams =
    filter === "active"
      ? { isActive: true, isTriggered: false }
      : filter === "triggered"
      ? { isTriggered: true }
      : {};

  const { data: alerts, isLoading } = useListPriceAlerts(queryParams, {
    query: { queryKey: ["alerts", filter] },
  });

  const createMutation = useCreatePriceAlert();
  const updateMutation = useUpdatePriceAlert();
  const deleteMutation = useDeletePriceAlert();

  const invalidate = () =>
    qc.invalidateQueries({ queryKey: getListPriceAlertsQueryKey() });

  const handleCreate = (form: typeof EMPTY_FORM) => {
    createMutation.mutate(
      {
        data: {
          productName: form.productName,
          productUrl: form.productUrl || undefined,
          storeName: form.storeName || undefined,
          currentPrice: form.currentPrice || undefined,
          targetPrice: form.targetPrice,
          originalPrice: form.originalPrice || undefined,
          notes: form.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          invalidate();
          setAddOpen(false);
          toast({ title: "Price alert created!" });
        },
      }
    );
  };

  const handleUpdate = (form: typeof EMPTY_FORM) => {
    updateMutation.mutate(
      {
        id: editAlert.id,
        data: {
          targetPrice: form.targetPrice || undefined,
          currentPrice: form.currentPrice || undefined,
          notes: form.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          invalidate();
          setEditAlert(null);
          toast({ title: "Alert updated!" });
        },
      }
    );
  };

  const handleToggle = (alert: any) => {
    updateMutation.mutate(
      { id: alert.id, data: { isActive: !alert.isActive } },
      { onSuccess: invalidate }
    );
  };

  const handleMarkTriggered = (alert: any) => {
    updateMutation.mutate(
      { id: alert.id, data: { isTriggered: true, isActive: false } },
      {
        onSuccess: () => {
          invalidate();
          toast({ title: "Marked as triggered!" });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this price alert?")) return;
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          invalidate();
          toast({ title: "Alert deleted." });
        },
      }
    );
  };

  const activeCount = alerts?.filter((a) => a.isActive && !a.isTriggered).length ?? 0;
  const triggeredCount = alerts?.filter((a) => a.isTriggered).length ?? 0;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Price Alerts</h1>
            <p className="text-muted-foreground mt-1">
              Track products and get notified when prices hit your target.
            </p>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-full font-bold shrink-0">
                <PlusCircle className="w-4 h-4 mr-2" />
                Set Alert
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>New Price Alert</DialogTitle>
              </DialogHeader>
              <AlertForm
                onSubmit={handleCreate}
                onClose={() => setAddOpen(false)}
                isPending={createMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: "Total Alerts",
              value: alerts?.length ?? "—",
              icon: Bell,
              color: "text-primary",
              bg: "bg-primary/5 border-primary/20",
            },
            {
              label: "Watching",
              value: activeCount,
              icon: Target,
              color: "text-blue-600",
              bg: "bg-blue-50 border-blue-100",
            },
            {
              label: "Triggered",
              value: triggeredCount,
              icon: BellRing,
              color: "text-green-600",
              bg: "bg-green-50 border-green-100",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} className={`border ${card.bg} shadow-sm`}>
                <CardHeader className="pb-1 pt-4 px-4">
                  <CardTitle className={`text-xs font-semibold uppercase tracking-wide ${card.color}`}>
                    <Icon className="w-3.5 h-3.5 inline mr-1" />
                    {card.label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pb-4 px-4">
                  {isLoading ? (
                    <Skeleton className="h-8 w-12" />
                  ) : (
                    <p className={`text-2xl font-extrabold ${card.color}`}>
                      {card.value}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium text-muted-foreground">Show:</span>
          {[
            { key: "all", label: "All" },
            { key: "active", label: "Watching" },
            { key: "triggered", label: "Triggered" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key as typeof filter)}
              className={`text-sm px-3 py-1 rounded-full border font-medium transition-colors ${
                filter === f.key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary hover:text-primary"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Alerts list */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : !alerts?.length ? (
          <div className="text-center py-20 bg-card rounded-xl border border-dashed">
            <Bell className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
            <h3 className="text-lg font-bold text-muted-foreground">No alerts yet</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Set a target price and track it until you get the best deal.
            </p>
            <Button className="mt-4 rounded-full" onClick={() => setAddOpen(true)}>
              <PlusCircle className="w-4 h-4 mr-2" /> Set Your First Alert
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => {
              const isBelow =
                alert.currentPrice &&
                parseFloat(alert.currentPrice) <= parseFloat(alert.targetPrice);

              return (
                <Card
                  key={alert.id}
                  className={`border shadow-sm transition-shadow hover:shadow-md ${
                    alert.isTriggered
                      ? "border-green-200 bg-green-50/30"
                      : !alert.isActive
                      ? "opacity-60 bg-muted/20"
                      : isBelow
                      ? "border-primary/40 bg-primary/5"
                      : ""
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="flex-1 min-w-0 space-y-2">
                        {/* Title row */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold truncate">{alert.productName}</span>
                          {alert.isTriggered && (
                            <span className="text-xs font-semibold text-green-700 bg-green-100 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Triggered
                            </span>
                          )}
                          {!alert.isActive && !alert.isTriggered && (
                            <span className="text-xs font-semibold text-muted-foreground bg-muted border px-2 py-0.5 rounded-full flex items-center gap-1">
                              <BellOff className="w-3 h-3" /> Paused
                            </span>
                          )}
                          {isBelow && !alert.isTriggered && (
                            <span className="text-xs font-semibold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                              At target!
                            </span>
                          )}
                        </div>

                        {/* Store */}
                        {alert.storeName && (
                          <p className="text-xs text-muted-foreground font-medium">{alert.storeName}</p>
                        )}

                        {/* Price row */}
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                          {alert.currentPrice && (
                            <span className="text-foreground font-semibold">
                              Current: <span className="text-primary">{formatRupees(alert.currentPrice)}</span>
                            </span>
                          )}
                          <span className="flex items-center gap-1 text-green-700 font-bold">
                            <Target className="w-3.5 h-3.5" />
                            Target: {formatRupees(alert.targetPrice)}
                          </span>
                          {alert.originalPrice && (
                            <span className="text-muted-foreground line-through text-xs">
                              MRP {formatRupees(alert.originalPrice)}
                            </span>
                          )}
                          <SavingsBadge
                            current={alert.currentPrice}
                            target={alert.targetPrice}
                          />
                        </div>

                        {alert.notes && (
                          <p className="text-xs text-muted-foreground italic">{alert.notes}</p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex sm:flex-col items-center gap-2 shrink-0 sm:justify-center">
                        {alert.productUrl && (
                          <a
                            href={alert.productUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-md border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                            title="Open product"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {!alert.isTriggered && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-muted-foreground hover:text-green-600"
                            title="Mark as triggered"
                            onClick={() => handleMarkTriggered(alert)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          className={`h-8 w-8 ${alert.isActive ? "text-muted-foreground hover:text-yellow-600" : "text-yellow-500 hover:text-primary"}`}
                          title={alert.isActive ? "Pause alert" : "Resume alert"}
                          onClick={() => handleToggle(alert)}
                        >
                          {alert.isActive ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => setEditAlert(alert)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(alert.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editAlert} onOpenChange={(o) => !o && setEditAlert(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Alert</DialogTitle>
          </DialogHeader>
          {editAlert && (
            <AlertForm
              initial={{
                productName: editAlert.productName,
                productUrl: editAlert.productUrl ?? "",
                storeName: editAlert.storeName ?? "",
                currentPrice: editAlert.currentPrice ?? "",
                targetPrice: editAlert.targetPrice,
                originalPrice: editAlert.originalPrice ?? "",
                notes: editAlert.notes ?? "",
              }}
              onSubmit={handleUpdate}
              onClose={() => setEditAlert(null)}
              isPending={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
