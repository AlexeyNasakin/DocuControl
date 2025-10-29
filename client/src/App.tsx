import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ServiceSelection from "@/pages/ServiceSelection";
import Questions from "@/pages/Questions";
import DocumentScanning from "@/pages/DocumentScanning";
import Results from "@/pages/Results";
import Verification from "@/pages/Verification";
import FinalResults from "@/pages/FinalResults";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={ServiceSelection} />
      <Route path="/questions" component={Questions} />
      <Route path="/scanning" component={DocumentScanning} />
      <Route path="/results" component={Results} />
      <Route path="/verification" component={Verification} />
      <Route path="/final-results" component={FinalResults} />
      <Route component={NotFound} />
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
