import { Switch, Route, Router as WouterRouter } from "wouter";
import Home from "@/pages/Home";
import FactDetail from "@/pages/FactDetail";
import Layout from "@/components/Layout";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/facts/:slug" component={FactDetail} />
      <Route> 
        {/* Fallback 404 */}
        {() => (
          <div className="container">
            <h2>Page not found</h2>
            <p>
              The page you’re looking for doesn’t exist. <a href="/">Go home</a>.
            </p>
          </div>
        )}
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}> 
      <Layout>
        <Router />
      </Layout>
    </WouterRouter>
  );
}
