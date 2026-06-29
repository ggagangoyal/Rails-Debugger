import { useListCategories, useGetCategory } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Link, useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Tag } from "lucide-react";
import { DealCard } from "@/components/shared";

export function CategoriesList() {
  const { data: categories, isLoading } = useListCategories();

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Browse Categories</h1>
        
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories?.map((cat) => (
              <Link key={cat.id} href={`/categories/${cat.slug}`}>
                <Card className="hover:border-primary/50 transition-colors h-full hover:shadow-md cursor-pointer group">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full gap-3">
                    <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center p-2 group-hover:bg-primary/10 transition-all text-primary">
                      {cat.iconUrl ? (
                        <img src={cat.iconUrl} alt={cat.name} className="max-w-full max-h-full object-contain" />
                      ) : (
                        <Tag className="w-8 h-8" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold group-hover:text-primary transition-colors">{cat.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{cat.dealsCount} Deals</p>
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

export function CategoryDetail() {
  const { slug } = useParams();
  const { data: category, isLoading } = useGetCategory(slug as string, {
    query: { enabled: !!slug, queryKey: ["getCategory", slug] }
  });

  if (isLoading) return <Layout><div className="animate-pulse h-96 bg-muted rounded-xl max-w-4xl mx-auto" /></Layout>;
  if (!category) return <Layout><div className="text-center py-20">Category not found</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-8 flex flex-col items-center text-center shadow-sm">
          <div className="w-20 h-20 rounded-full bg-white shadow-sm flex items-center justify-center text-primary mb-4">
            {category.iconUrl ? (
              <img src={category.iconUrl} alt={category.name} className="w-10 h-10 object-contain" />
            ) : (
              <Tag className="w-10 h-10" />
            )}
          </div>
          <h1 className="text-3xl font-extrabold mb-2">{category.name}</h1>
          {category.description && <p className="text-muted-foreground max-w-2xl">{category.description}</p>}
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold flex items-center gap-2"><Tag className="w-5 h-5 text-primary" /> Deals in {category.name}</h2>
          {category.deals?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border border-dashed rounded-xl bg-card">No deals found in this category.</div>
          ) : (
            category.deals?.map(deal => <DealCard key={deal.id} deal={deal} />)
          )}
        </div>
      </div>
    </Layout>
  );
}
