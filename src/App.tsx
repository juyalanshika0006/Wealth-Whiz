import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Expenses from "@/pages/Expenses";
import UploadPage from "@/pages/UploadPage";
import Insights from "@/pages/Insights";
import Predictions from "@/pages/Predictions";
import Suggestions from "@/pages/Suggestions";
import Onboarding from "@/pages/Onboarding";
import NotFound from "@/pages/NotFound";
import Settings from "@/pages/Settings";
import FutureShock from "@/pages/FutureShock";
import { getOnboardingProfile } from "@/lib/onboarding";
import { pageTransition } from "@/lib/animations";

const queryClient = new QueryClient();

const ProtectedAppLayout = () => {
  const profile = getOnboardingProfile();
  if (!profile) {
    return <Navigate to="/onboarding" replace />;
  }
  return <AppLayout />;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={pageTransition.initial}
        animate={pageTransition.animate}
        exit={pageTransition.exit}
        transition={pageTransition.transition}
      >
        <Routes location={location}>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route element={<ProtectedAppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/predictions" element={<Predictions />} />
            <Route path="/suggestions" element={<Suggestions />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/future-shock" element={<FutureShock />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
