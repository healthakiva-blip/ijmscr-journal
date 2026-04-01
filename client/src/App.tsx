import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Guidelines from "@/pages/Guidelines";
import Submit from "@/pages/Submit";
import Archive from "@/pages/Archive";
import EditorialBoard from "@/pages/EditorialBoard";
import Ethics from "@/pages/Ethics";
import PeerReview from "@/pages/PeerReview";
import Policies from "@/pages/Policies";
import Contact from "@/pages/Contact";
import ArticleView from "@/pages/ArticleView";
import Partners from "@/pages/Partners";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/guidelines" component={Guidelines} />
      <Route path="/submit" component={Submit} />
      <Route path="/archive" component={Archive} />
      <Route path="/article/:id" component={ArticleView} />
      <Route path="/editorial-board" component={EditorialBoard} />
      <Route path="/ethics" component={Ethics} />
      <Route path="/peer-review" component={PeerReview} />
      <Route path="/policies" component={Policies} />
      <Route path="/partners" component={Partners} />
      <Route path="/contact" component={Contact} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router hook={useHashLocation}>
          <AppRouter />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
