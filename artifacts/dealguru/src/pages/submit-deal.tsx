import { useEffect } from "react";
import { useCreateDeal, useListStores, useListCategories } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Clock, LogIn } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Skeleton } from "@/components/ui/skeleton";

const dealSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  url: z.string().url("Must be a valid URL"),
  description: z.string().optional(),
  couponCode: z.string().optional(),
  dealPrice: z.coerce.number().optional(),
  mrp: z.coerce.number().optional(),
  storeId: z.coerce.number().optional(),
  categoryId: z.coerce.number().optional(),
});

export default function SubmitDeal() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isLoading: authLoading, isAdmin } = useAuth();
  const createDeal = useCreateDeal();
  
  const { data: stores } = useListStores();
  const { data: categories } = useListCategories();

  useEffect(() => {
    if (!authLoading && !user) setLocation("/login");
  }, [authLoading, user, setLocation]);

  const form = useForm<z.infer<typeof dealSchema>>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      title: "",
      url: "",
      description: "",
      couponCode: "",
      dealPrice: undefined,
      mrp: undefined,
      storeId: undefined,
      categoryId: undefined,
    }
  });

  const onSubmit = (values: z.infer<typeof dealSchema>) => {
    createDeal.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          if (isAdmin) {
            toast({ title: "Deal published!", description: "Your deal is now live." });
            setLocation(`/deals/${data.slug}`);
          } else {
            toast({
              title: "Deal submitted for review!",
              description: "An admin will review your deal shortly.",
            });
            setLocation("/my-deals");
          }
        },
        onError: () => {
          toast({ title: "Failed to submit deal", variant: "destructive" });
        }
      }
    );
  };

  if (authLoading || !user) {
    return (
      <Layout>
        <div className="space-y-4 max-w-2xl mx-auto">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Submit a Deal</h1>
          <p className="text-muted-foreground">Found a great offer? Share it with the DealGuru community!</p>
        </div>

        {!isAdmin && (
          <div className="mb-6 flex items-start gap-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm">
            <Clock className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <strong>Heads up:</strong> Deals submitted by regular users go through an admin review before they appear publicly. You can track your submissions at <Link href="/my-deals" className="underline font-medium">My Deals</Link>.
            </div>
          </div>
        )}

        <div className="bg-card border rounded-2xl p-6 sm:p-8 shadow-sm">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deal URL *</FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deal Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Sony WH-1000XM4 Wireless Headphones" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="dealPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deal Price (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 19990" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mrp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MRP (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 29990" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="storeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Store</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a store" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {stores?.map(s => (
                            <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories?.map(c => (
                            <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="couponCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coupon Code (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. SAVE50" className="uppercase font-mono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Any additional details, features, or instructions to get the deal..." className="min-h-[120px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full font-bold rounded-full text-lg h-12" disabled={createDeal.isPending}>
                {createDeal.isPending ? "Submitting..." : <><PlusCircle className="w-5 h-5 mr-2" /> Post Deal</>}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}
