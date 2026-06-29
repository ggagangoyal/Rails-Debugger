import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/lib/auth-context";

import Home from "@/pages/home";
import DealDetail from "@/pages/deal-detail";
import SubmitDeal from "@/pages/submit-deal";
import SearchResults from "@/pages/search";
import { StoresList, StoreDetail } from "@/pages/store-pages";
import { CategoriesList, CategoryDetail } from "@/pages/category-pages";
import CashbackTracker from "@/pages/cashback";
import PriceAlerts from "@/pages/alerts";
import AuthPage from "@/pages/auth";
import AdminPanel from "@/pages/admin";
import MyDeals from "@/pages/my-deals";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/deals/:slug" component={DealDetail} />
      <Route path="/stores" component={StoresList} />
      <Route path="/stores/:slug" component={StoreDetail} />
      <Route path="/categories" component={CategoriesList} />
      <Route path="/categories/:slug" component={CategoryDetail} />
      <Route path="/submit" component={SubmitDeal} />
      <Route path="/search" component={SearchResults} />
      <Route path="/cashback" component={CashbackTracker} />
      <Route path="/alerts" component={PriceAlerts} />
      <Route path="/login" component={AuthPage} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/my-deals" component={MyDeals} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
