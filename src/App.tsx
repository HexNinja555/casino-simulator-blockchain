import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { CasinoProvider } from "@/contexts/CasinoContext";
import { UiProvider } from "@/contexts/UiContext";
import AppShell from "@/components/layout/AppShell";
import Index from "./pages/Index";
import CasinoPage from "./pages/CasinoPage";
import GamePage from "./pages/GamePage";
import PromotionsPage from "./pages/PromotionsPage";
import RewardsPage from "./pages/RewardsPage";
import VipPage from "./pages/VipPage";
import LeaderboardsPage from "./pages/LeaderboardsPage";
import TournamentsPage from "./pages/TournamentsPage";
import WalletPage from "./pages/WalletPage";
import ProfilePage from "./pages/ProfilePage";
import ResponsiblePlayPage from "./pages/ResponsiblePlayPage";
import FairnessPage from "./pages/FairnessPage";
import SupportPage from "./pages/SupportPage";
import AdminPage from "./pages/AdminPage";
import AuthPage from "./pages/AuthPage";
import LegalPage from "./pages/LegalPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider defaultTheme="dark">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner theme="dark" position="top-right" richColors />
        <BrowserRouter>
          <CasinoProvider>
            <UiProvider>
              <AppShell>
                <Routes>
                  <Route path="/" element={<Index />} />

                  <Route path="/casino" element={<CasinoPage />} />
                  <Route path="/casino/:category" element={<CasinoPage />} />
                  <Route path="/games/:slug" element={<GamePage />} />

                  <Route path="/promotions" element={<PromotionsPage />} />
                  <Route path="/promotions/:slug" element={<PromotionsPage />} />
                  <Route path="/rewards" element={<RewardsPage />} />
                  <Route path="/missions" element={<RewardsPage />} />
                  <Route path="/achievements" element={<RewardsPage />} />
                  <Route path="/vip" element={<VipPage />} />
                  <Route path="/leaderboards" element={<LeaderboardsPage />} />
                  <Route path="/tournaments" element={<TournamentsPage />} />
                  <Route path="/tournaments/:slug" element={<TournamentsPage />} />

                  <Route path="/wallet" element={<WalletPage />} />
                  <Route path="/transactions" element={<WalletPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/profile/security" element={<ProfilePage />} />
                  <Route path="/profile/preferences" element={<ProfilePage />} />
                  <Route path="/profile/responsible-play" element={<ResponsiblePlayPage />} />
                  <Route path="/responsible-play" element={<ResponsiblePlayPage />} />

                  <Route path="/fairness" element={<FairnessPage />} />
                  <Route path="/fairness/verify" element={<FairnessPage />} />

                  <Route path="/support" element={<SupportPage />} />
                  <Route path="/support/tickets" element={<SupportPage />} />
                  <Route path="/support/articles/:slug" element={<SupportPage />} />

                  <Route path="/login" element={<AuthPage />} />
                  <Route path="/register" element={<AuthPage />} />

                  <Route path="/terms" element={<LegalPage />} />
                  <Route path="/privacy" element={<LegalPage />} />
                  <Route path="/demo-disclosure" element={<LegalPage />} />

                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/admin/:section" element={<AdminPage />} />

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </AppShell>
            </UiProvider>
          </CasinoProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
