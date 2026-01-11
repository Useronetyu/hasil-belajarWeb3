import { motion } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { Coins, TrendingUp, Gem, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function BalanceDisplay() {
  const { state, claimPending, getAutoMineRate } = useGame();
  const autoMineRate = getAutoMineRate();

  return (
    <div className="w-full space-y-4">
      {/* Main Balance Card */}
      <motion.div
        className="glass rounded-2xl p-6 border border-primary/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-emerald flex items-center justify-center glow-emerald">
              <Coins className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Total Balance</p>
              <p className="font-display text-2xl md:text-3xl font-bold text-foreground text-glow-emerald">
                {state.balance.toLocaleString()}
              </p>
            </div>
          </div>
          
          {state.crystals > 0 && (
            <div className="flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-xl">
              <Gem className="w-5 h-5 text-primary" />
              <span className="font-display text-primary font-bold">{state.crystals}</span>
            </div>
          )}
        </div>

        {/* Pending Balance */}
        {state.pendingBalance > 0 && (
          <div className="flex items-center justify-between bg-secondary/30 rounded-xl p-4 mt-4">
            <div>
              <p className="text-muted-foreground text-xs">Pending Coins</p>
              <p className="font-display text-xl text-primary font-bold animate-pulse-glow">
                +{state.pendingBalance.toLocaleString()}
              </p>
            </div>
            <Button
              onClick={claimPending}
              className="bg-gradient-purple hover:opacity-90 glow-purple font-display"
            >
              Claim
            </Button>
          </div>
        )}
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          className="glass rounded-xl p-4 border border-border"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald" />
            <span className="text-muted-foreground text-xs">Total Mined</span>
          </div>
          <p className="font-display text-lg font-bold text-foreground">
            {state.totalMined.toLocaleString()}
          </p>
        </motion.div>

        <motion.div
          className="glass rounded-xl p-4 border border-border"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Cpu className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground text-xs">Auto-Mine</span>
          </div>
          <p className="font-display text-lg font-bold text-foreground">
            {autoMineRate.toFixed(1)}<span className="text-muted-foreground text-sm">/s</span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
