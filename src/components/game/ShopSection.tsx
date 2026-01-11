import { motion } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { Bot, Zap, Lock, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGameSounds } from '@/hooks/useSound';

export function ShopSection() {
  const { state, buyBot, buyUpgrade } = useGame();
  const { playPurchaseSound } = useGameSounds();

  const handleBuyBot = (botId: string) => {
    const bot = state.bots.find(b => b.id === botId);
    if (bot && state.balance >= bot.cost) {
      buyBot(botId);
      playPurchaseSound();
    }
  };

  const handleBuyUpgrade = (upgradeId: string) => {
    const upgrade = state.upgrades.find(u => u.id === upgradeId);
    if (upgrade && state.balance >= upgrade.cost && !upgrade.purchased) {
      buyUpgrade(upgradeId);
      playPurchaseSound();
    }
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Bots Section */}
      <div>
        <h2 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          Auto-Mining Bots
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.bots.map((bot, index) => {
            const isOwned = state.ownedBots.includes(bot.id);
            const canAfford = state.balance >= bot.cost;
            
            return (
              <motion.div
                key={bot.id}
                className={cn(
                  "glass rounded-xl p-4 border transition-all duration-300",
                  isOwned 
                    ? "border-emerald/50 bg-emerald/5" 
                    : canAfford 
                      ? "border-primary/30 hover:border-primary/60" 
                      : "border-border opacity-60"
                )}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-3xl">{bot.icon}</div>
                  <div className="px-2 py-1 rounded-full bg-secondary text-xs font-medium text-muted-foreground">
                    Lv.{bot.level}
                  </div>
                </div>
                
                <h3 className="font-display font-bold text-foreground mb-1">{bot.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  +{bot.miningRate} coins/sec
                </p>
                
                {isOwned ? (
                  <div className="flex items-center gap-2 text-emerald font-medium">
                    <Check className="w-4 h-4" />
                    Active
                  </div>
                ) : (
                  <Button
                    onClick={() => handleBuyBot(bot.id)}
                    disabled={!canAfford}
                    className={cn(
                      "w-full font-display",
                      canAfford 
                        ? "bg-gradient-purple hover:opacity-90" 
                        : "bg-secondary text-muted-foreground"
                    )}
                  >
                    {canAfford ? `Buy ${bot.cost.toLocaleString()}` : (
                      <span className="flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        {bot.cost.toLocaleString()}
                      </span>
                    )}
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Upgrades Section */}
      <div>
        <h2 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-gold" />
          Click Upgrades
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.upgrades.map((upgrade, index) => {
            const canAfford = state.balance >= upgrade.cost;
            
            return (
              <motion.div
                key={upgrade.id}
                className={cn(
                  "glass rounded-xl p-4 border transition-all duration-300",
                  upgrade.purchased 
                    ? "border-gold/50 bg-gold/5" 
                    : canAfford 
                      ? "border-primary/30 hover:border-primary/60" 
                      : "border-border opacity-60"
                )}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl">{upgrade.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-display font-bold text-foreground">{upgrade.name}</h3>
                    <p className="text-sm text-muted-foreground">{upgrade.description}</p>
                  </div>
                  
                  {upgrade.purchased ? (
                    <div className="flex items-center gap-1 text-gold font-medium">
                      <Check className="w-4 h-4" />
                      Active
                    </div>
                  ) : (
                    <Button
                      onClick={() => handleBuyUpgrade(upgrade.id)}
                      disabled={!canAfford}
                      size="sm"
                      className={cn(
                        "font-display",
                        canAfford 
                          ? "bg-gradient-gold hover:opacity-90 text-background" 
                          : "bg-secondary text-muted-foreground"
                      )}
                    >
                      {upgrade.cost.toLocaleString()}
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
