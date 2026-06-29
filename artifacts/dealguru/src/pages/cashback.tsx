import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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
  useListCashbackEntries,
  useGetCashbackSummary,
  useCreateCashbackEntry,
  useUpdateCashbackEntry,
  useDeleteCashbackEntry,
  useListStores,
  getListCashbackEntriesQueryKey,
  getGetCashbackSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  PlusCircle,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  IndianRupee,
  Trash2,
  Pencil,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_CONFIG = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-800 border-blue-200", icon: CheckCircle2 },
  paid: { label: "Paid", color: "bg-green-100 text-green-800 border-green-200", icon: IndianRupee },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800 border-red-200", icon: XCircle },
} as const;

type Status = keyof typeof STATUS_CONFIG;

function formatRupees(val: string | null | undefined) {
  if (!val) return "₹0";
  const n = parseFloat(val);
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const EMPTY_FORM = {
  storeName: "",
  dealTitle: "",
  orderAmount: "",
  cashbackPercent: "",
  cashbackAmount: "",
  status: "pending" as Status,
  orderDate: new Date().toISOString().slice(0, 10),
  expectedDate: "",
  notes: "",
};

function CashbackForm({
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

  const autoCalc = () => {
    if (form.orderAmount && form.cashbackPercent) {
      const amt = (parseFloat(form.orderAmount) * parseFloat(form.cashbackPercent)) / 100;
      set("cashbackAmount", amt.toFixed(2));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label>Store Name</Label>
          <Select
            value={form.storeName}
            onValueChange={(v) => set("storeName", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select store" />
            </SelectTrigger>
            <SelectContent>
              {stores?.map((s) => (
                <SelectItem key={s.id} value={s.name}>
                  {s.name}
                </SelectItem>
              ))}
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          {form.storeName === "Other" && (
            <Input
              className="mt-2"
              placeholder="Enter store name"
              value=""
              onChange={(e) => set("storeName", e.target.value)}
            />
          )}
        </div>

        <div className="col-span-2">
          <Label>Deal / Order Description</Label>
          <Input
            required
            placeholder="e.g. iPhone 15 Pro via HDFC offer"
            value={form.dealTitle}
            onChange={(e) => set("dealTitle", e.target.value)}
          />
        </div>

        <div>
          <Label>Order Amount (₹)</Label>
          <Input
            required
            type="number"
            min="0"
            step="0.01"
            placeholder="1999.00"
            value={form.orderAmount}
            onChange={(e) => set("orderAmount", e.target.value)}
            onBlur={autoCalc}
          />
        </div>

        <div>
          <Label>Cashback % (optional)</Label>
          <Input
            type="number"
            min="0"
            max="100"
            step="0.01"
            placeholder="5"
            value={form.cashbackPercent}
            onChange={(e) => set("cashbackPercent", e.target.value)}
            onBlur={autoCalc}
          />
        </div>

        <div>
          <Label>Cashback Amount (₹)</Label>
          <Input
            required
            type="number"
            min="0"
            step="0.01"
            placeholder="100.00"
            value={form.cashbackAmount}
            onChange={(e) => set("cashbackAmount", e.target.value)}
          />
        </div>

        <div>
          <Label>Status</Label>
          <Select
            value={form.status}
            onValueChange={(v) => set("status", v as Status)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Order Date</Label>
          <Input
            required
            type="date"
            value={form.orderDate}
            onChange={(e) => set("orderDate", e.target.value)}
          />
        </div>

        <div>
          <Label>Expected By (optional)</Label>
          <Input
            type="date"
            value={form.expectedDate}
            onChange={(e) => set("expectedDate", e.target.value)}
          />
        </div>

        <div className="col-span-2">
          <Label>Notes (optional)</Label>
          <Input
            placeholder="Any notes about this cashback"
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
          {isPending ? "Saving..." : "Save Entry"}
        </Button>
      </div>
    </form>
  );
}

export default function CashbackTracker() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<any>(null);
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

  const { data: entries, isLoading } = useListCashbackEntries(
    filterStatus !== "all" ? { status: filterStatus as Status } : {},
    { query: { queryKey: ["cashback", filterStatus] } }
  );
  const { data: summary } = useGetCashbackSummary();

  const createMutation = useCreateCashbackEntry();
  const updateMutation = useUpdateCashbackEntry();
  const deleteMutation = useDeleteCashbackEntry();

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListCashbackEntriesQueryKey() });
    qc.invalidateQueries({ queryKey: getGetCashbackSummaryQueryKey() });
  };

  const handleCreate = (form: typeof EMPTY_FORM) => {
    createMutation.mutate(
      {
        data: {
          storeName: form.storeName || "Unknown Store",
          dealTitle: form.dealTitle,
          orderAmount: form.orderAmount,
          cashbackPercent: form.cashbackPercent || undefined,
          cashbackAmount: form.cashbackAmount,
          status: form.status,
          orderDate: new Date(form.orderDate).toISOString(),
          expectedDate: form.expectedDate
            ? new Date(form.expectedDate).toISOString()
            : undefined,
          notes: form.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          invalidate();
          setAddOpen(false);
          toast({ title: "Cashback entry added!" });
        },
      }
    );
  };

  const handleUpdate = (form: typeof EMPTY_FORM) => {
    updateMutation.mutate(
      {
        id: editEntry.id,
        data: {
          status: form.status,
          notes: form.notes || undefined,
          expectedDate: form.expectedDate
            ? new Date(form.expectedDate).toISOString()
            : undefined,
        },
      },
      {
        onSuccess: () => {
          invalidate();
          setEditEntry(null);
          toast({ title: "Entry updated!" });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this cashback entry?")) return;
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          invalidate();
          toast({ title: "Entry deleted." });
        },
      }
    );
  };

  const StatusBadge = ({ status }: { status: Status }) => {
    const cfg = STATUS_CONFIG[status];
    const Icon = cfg.icon;
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.color}`}
      >
        <Icon className="w-3 h-3" />
        {cfg.label}
      </span>
    );
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Cashback Tracker</h1>
            <p className="text-muted-foreground mt-1">Track your pending and received cashback from Indian stores.</p>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-full font-bold shrink-0">
                <PlusCircle className="w-4 h-4 mr-2" />
                Log Cashback
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>New Cashback Entry</DialogTitle>
              </DialogHeader>
              <CashbackForm
                onSubmit={handleCreate}
                onClose={() => setAddOpen(false)}
                isPending={createMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Pending",
              value: summary?.totalPending,
              icon: Clock,
              color: "text-yellow-600",
              bg: "bg-yellow-50 border-yellow-100",
            },
            {
              label: "Confirmed",
              value: summary?.totalConfirmed,
              icon: CheckCircle2,
              color: "text-blue-600",
              bg: "bg-blue-50 border-blue-100",
            },
            {
              label: "Total Earned",
              value: summary?.totalEarned,
              icon: Wallet,
              color: "text-green-600",
              bg: "bg-green-50 border-green-100",
            },
            {
              label: "Cancelled",
              value: summary?.totalCancelled,
              icon: XCircle,
              color: "text-red-500",
              bg: "bg-red-50 border-red-100",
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
                  {summary ? (
                    <p className={`text-2xl font-extrabold ${card.color}`}>
                      {formatRupees(card.value)}
                    </p>
                  ) : (
                    <Skeleton className="h-8 w-24" />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filter + table */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium text-muted-foreground">Filter:</span>
            {["all", "pending", "confirmed", "paid", "cancelled"].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`text-sm px-3 py-1 rounded-full border font-medium transition-colors ${
                  filterStatus === s
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:border-primary hover:text-primary"
                }`}
              >
                {s === "all" ? "All" : STATUS_CONFIG[s as Status].label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : !entries?.length ? (
            <div className="text-center py-20 bg-card rounded-xl border border-dashed">
              <Wallet className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
              <h3 className="text-lg font-bold text-muted-foreground">No cashback entries yet</h3>
              <p className="text-muted-foreground mt-1 text-sm">Start logging your deals to track money back.</p>
              <Button className="mt-4 rounded-full" onClick={() => setAddOpen(true)}>
                <PlusCircle className="w-4 h-4 mr-2" /> Log Your First Cashback
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => (
                <Card key={entry.id} className="border bg-card shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-bold text-sm truncate">{entry.dealTitle}</span>
                          <StatusBadge status={entry.status as Status} />
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-medium text-foreground/70">{entry.storeName}</span>
                          <span>Order: {formatRupees(entry.orderAmount)}</span>
                          {entry.cashbackPercent && (
                            <span>{parseFloat(entry.cashbackPercent)}% back</span>
                          )}
                          <span>Ordered {formatDate(entry.orderDate)}</span>
                          {entry.expectedDate && (
                            <span>Expected by {formatDate(entry.expectedDate)}</span>
                          )}
                        </div>
                        {entry.notes && (
                          <p className="text-xs text-muted-foreground mt-1 italic">{entry.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xl font-extrabold text-green-600">
                          +{formatRupees(entry.cashbackAmount)}
                        </span>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => setEditEntry(entry)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(entry.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editEntry} onOpenChange={(o) => !o && setEditEntry(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Update Cashback Entry</DialogTitle>
          </DialogHeader>
          {editEntry && (
            <CashbackForm
              initial={{
                storeName: editEntry.storeName,
                dealTitle: editEntry.dealTitle,
                orderAmount: editEntry.orderAmount,
                cashbackPercent: editEntry.cashbackPercent ?? "",
                cashbackAmount: editEntry.cashbackAmount,
                status: editEntry.status,
                orderDate: editEntry.orderDate.slice(0, 10),
                expectedDate: editEntry.expectedDate?.slice(0, 10) ?? "",
                notes: editEntry.notes ?? "",
              }}
              onSubmit={handleUpdate}
              onClose={() => setEditEntry(null)}
              isPending={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
