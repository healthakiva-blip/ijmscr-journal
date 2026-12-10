import { useMemo } from "react";
import { withViewTransition } from "@/lib/motion";
import { Switch, Route, Router, Redirect, type BaseLocationHook } from "wouter";
import { useBrowserLocation } from "wouter/use-browser-location";
import { memoryLocation } from "wouter/memory-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Guidelines from "@/pages/Guidelines";
import Submit from "@/pages/Submit";
import Articles from "@/pages/Articles";
import EditorialBoard from "@/pages/EditorialBoard";
import Ethics from "@/pages/Ethics";
import PeerReview from "@/pages/PeerReview";
import Policies from "@/pages/Policies";
import Contact from "@/pages/Contact";
import ArticleView from "@/pages/ArticleView";
import Partners from "@/pages/Partners";
import Fees from "@/pages/Fees";
import Publisher from "@/pages/Publisher";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Track from "@/pages/Track";

/** Browser routing that treats "/articles/x/" and "/articles/x" as the same page
 * (prerendered pages are served from folders, so crawlers see trailing slashes). */
const useCleanLocation: BaseLocationHook = (router?: any) => {
  const [location, navigate] = useBrowserLocation(router);
  const smoothNavigate = useMemo(() => withViewTransition(navigate), [navigate]);
  return [location.length > 1 ? location.replace(/\/+$/, "") : location, smoothNavigate];
};

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/guidelines" component={Guidelines} />
      <Route path="/submit" component={Submit} />
      <Route path="/articles" component={Articles} />
      <Route path="/articles/:slug" component={ArticleView} />
      <Route path="/archive"><Redirect to="/articles" replace /></Route>
      <Route path="/article/:slug">{(p) => <Redirect to={`/articles/${p.slug}`} replace />}</Route>
      <Route path="/editorial-board" component={EditorialBoard} />
      <Route path="/ethics" component={Ethics} />
      <Route path="/peer-review" component={PeerReview} />
      <Route path="/policies" component={Policies} />
      <Route path="/partners" component={Partners} />
      <Route path="/contact" component={Contact} />
      <Route path="/fees" component={Fees} />
      <Route path="/publisher" component={Publisher} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/track" component={Track} />
      <Route component={NotFound} />
    </Switch>
  );
}

// Self-contained preview build (VITE_PREVIEW=1): routes live in memory so the site runs inside a single hosted page.
const PREVIEW = import.meta.env.VITE_PREVIEW === "1";
const previewLocation = PREVIEW && typeof window !== "undefined" ? memoryLocation({ path: "/" }) : null;

export default function App({ ssrPath, ssrSearch }: { ssrPath?: string; ssrSearch?: string }) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router hook={previewLocation?.hook ?? useCleanLocation} ssrPath={ssrPath} ssrSearch={ssrSearch}>
          <AppRouter />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}


