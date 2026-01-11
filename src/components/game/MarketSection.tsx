import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useMarket, MarketListing } from '@/contexts/MarketContext';
import { Store, Lock, CheckCircle, Loader2, ShieldCheck, ArrowRightLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function MarketSection() {
  const { state, spendCoins, addInventoryItem } = useGame();
  const { listings, buyItem } = useMarket();
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [escrowStep, setEscrowStep] = useState(0);

  const handleBuy = async (listing: MarketListing) => {
    if (state.balance < listing.price) return;
    
    setBuyingId(listing.id);
    setEscrowStep(1);
    
    // Step 1: Locking funds
    await new Promise(r => setTimeout(r, 1500));
    setEscrowStep(2);
    
    // Step 2: Verifying
    await new Promise(r => setTimeout(r, 1500));
    setEscrowStep(3);
    
    // Step 3: Complete
    await new Promise(r => setTimeout(r, 1000));
    
    // Execute purchase
    spendCoins(listing.price);
    const item = buyItem(listing.id);
    if (item) {
      addInventoryItem({
        id: item.id,
        name: item.itemName,
        type: item.itemType,
        rarity: item.rarity,
        quantity: 1,
        icon: item.icon,
      });
    }
    
    setBuyingId(null);
    setEscrowStep(0);
  };

  const rarityColors = {
    common: 'text-muted-foreground border-muted',
    rare: 'text-cyber-blue border-cyber-blue/50',
    epic: 'text-primary border-primary/50',
    legendary: 'text-gold border-gold/50',
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
        <Store className="w-5 h-5 text-primary" />
        Trade Hub
      </h2>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map((listing, index) => {
          const canAfford = state.balance >= listing.price;
          
          return (
            <motion.div
              key={listing.id}
              className={cn(
                "glass rounded-xl p-4 border transition-all",
                rarityColors[listing.rarity]
              )}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl">{listing.icon}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-foreground truncate">
                    {listing.itemName}
                  </h3>
                  <p className={cn("text-xs font-medium capitalize", rarityColors[listing.rarity])}>
                    {listing.rarity} {listing.itemType}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 font-mono">
                    Seller: {listing.sellerAddress}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
                <span className="font-display font-bold text-emerald">
                  {listing.price.toLocaleString()} coins
                </span>
                <Button
                  size="sm"
                  onClick={() => handleBuy(listing)}
                  disabled={!canAfford || buyingId === listing.id}
                  className={cn(
                    "font-display",
                    canAfford 
                      ? "bg-gradient-emerald hover:opacity-90" 
                      : "bg-secondary text-muted-foreground"
                  )}
                >
                  {buyingId === listing.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : canAfford ? (
                    'Buy'
                  ) : (
                    <Lock className="w-3 h-3" />
                  )}
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Escrow Modal */}
      <AnimatePresence>
        {buyingId && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass rounded-2xl p-8 border border-primary/30 max-w-sm w-full mx-4"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h3 className="font-display text-xl font-bold text-foreground text-center mb-6">
                Smart Contract Escrow
              </h3>
              
              <div className="space-y-4">
                {/* Step 1 */}
                <div className={cn(
                  "flex items-center gap-4 p-4 rounded-xl transition-all",
                  escrowStep >= 1 ? "bg-primary/10" : "bg-secondary/30"
                )}>
                  {escrowStep === 1 ? (
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  ) : escrowStep > 1 ? (
                    <CheckCircle className="w-6 h-6 text-emerald" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-muted" />
                  )}
                  <span className={cn(
                    "font-medium",
                    escrowStep >= 1 ? "text-foreground" : "text-muted-foreground"
                  )}>
                    Locking Funds...
                  </span>
                </div>

                {/* Step 2 */}
                <div className={cn(
                  "flex items-center gap-4 p-4 rounded-xl transition-all",
                  escrowStep >= 2 ? "bg-primary/10" : "bg-secondary/30"
                )}>
                  {escrowStep === 2 ? (
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  ) : escrowStep > 2 ? (
                    <ShieldCheck className="w-6 h-6 text-emerald" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-muted" />
                  )}
                  <span className={cn(
                    "font-medium",
                    escrowStep >= 2 ? "text-foreground" : "text-muted-foreground"
                  )}>
                    Verifying Item Authenticity...
                  </span>
                </div>

                {/* Step 3 */}
                <div className={cn(
                  "flex items-center gap-4 p-4 rounded-xl transition-all",
                  escrowStep >= 3 ? "bg-emerald/10" : "bg-secondary/30"
                )}>
                  {escrowStep === 3 ? (
                    <ArrowRightLeft className="w-6 h-6 text-emerald animate-pulse" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-muted" />
                  )}
                  <span className={cn(
                    "font-medium",
                    escrowStep >= 3 ? "text-emerald" : "text-muted-foreground"
                  )}>
                    Swap Executed!
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
