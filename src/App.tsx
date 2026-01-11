import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WagmiProvider, createConfig, http } from 'wagmi';
import { mainnet } from 'wagmi/chains';
import { GameProvider } from '@/contexts/GameContext';
import { MarketProvider } from '@/contexts/MarketContext';
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { Suspense } from "react";

const queryClient = new QueryClient();

const wagmiConfig = createConfig({
  chains: [mainnet],
  transports: {
    [mainnet.id]: http(),
  },
});

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 animate-pulse" />
        <p className="text-muted-foreground">Loading CryptoMiner Pro...</p>
      </div>
    </div>
  );
}

const App = () => (
  <Suspense fallback={<LoadingFallback />}>
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <GameProvider>
          <MarketProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner position="top-center" theme="dark" />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </MarketProvider>
        </GameProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </Suspense>
);

export default App;
