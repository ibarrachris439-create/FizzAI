import { Switch, Route } from "wouter";
import { lazy, Suspense } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "@/pages/landing";
import Chat from "@/pages/chat";

// Lazy load non-critical pages for faster initial load
const Profile = lazy(() => import("@/pages/profile"));
const Privacy = lazy(() => import("@/pages/privacy"));
const Terms = lazy(() => import("@/pages/terms"));
const Contact = lazy(() => import("@/pages/contact"));
const Subscribe = lazy(() => import("@/pages/subscribe"));
const NotFound = lazy(() => import("@/pages/not-found"));

// Empty loading component for lazy pages
const PageLoader = () => null;

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/chat" component={Chat} />
      <Route path="/chat/:id" component={Chat} />
      <Route path="/profile" component={() => <Suspense fallback={<PageLoader />}><Profile /></Suspense>} />
      <Route path="/privacy" component={() => <Suspense fallback={<PageLoader />}><Privacy /></Suspense>} />
      <Route path="/terms" component={() => <Suspense fallback={<PageLoader />}><Terms /></Suspense>} />
      <Route path="/contact" component={() => <Suspense fallback={<PageLoader />}><Contact /></Suspense>} />
      <Route path="/subscribe" component={() => <Suspense fallback={<PageLoader />}><Subscribe /></Suspense>} />
      <Route component={() => <Suspense fallback={<PageLoader />}><NotFound /></Suspense>} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
