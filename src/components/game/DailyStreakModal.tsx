import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useEffect, useState } from 'react';
import { Gift, Flame, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const dailyRewards = [
  { day: 1, reward: 100, icon: '🎁' },
  { day: 2, reward: 250, icon: '🎁' },
  { day: 3, reward: 500, icon: '💝' },
  { day: 4, reward: 1000, icon: '💝' },
  { day: 5, reward: 2000, icon: '🎊' },
  { day: 6, reward: 3500, icon: '🎊' },
  { day: 7, reward: 5000, icon: '👑' },
];

export function DailyStreakModal() {
  const { state, claimDaily, setDailyStreak } = useGame();
  const [isOpen, setIsOpen] = useState(false);
  const [canClaim, setCanClaim] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    const lastLogin = state.lastLoginDate;

    if (!lastLogin) {
      // First time user
      setDailyStreak(1);
      setCanClaim(true);
      setIsOpen(true);
    } else if (lastLogin !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastLogin === yesterday.toDateString()) {
        // Consecutive day
        const newStreak = Math.min(state.dailyStreak + 1, 7);
        setDailyStreak(newStreak);
        setCanClaim(true);
        setIsOpen(true);
      } else {
        // Streak broken
        setDailyStreak(1);
        setCanClaim(true);
        setIsOpen(true);
      }
    }
  }, []);

  const handleClaim = () => {
    const reward = dailyRewards[state.dailyStreak - 1]?.reward || 100;
    claimDaily(reward);
    setCanClaim(false);
    setTimeout(() => setIsOpen(false), 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="glass rounded-2xl p-6 border border-primary/30 max-w-sm w-full relative overflow-hidden"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            {/* Close button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-purple flex items-center justify-center glow-purple">
                <Gift className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold text-foreground">Daily Reward!</h2>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Flame className="w-5 h-5 text-destructive" />
                <span className="text-muted-foreground">
                  Day <span className="text-primary font-display font-bold">{state.dailyStreak}</span> Streak
                </span>
              </div>
            </div>

            {/* Rewards Grid */}
            <div className="grid grid-cols-7 gap-1 mb-6">
              {dailyRewards.map((day, index) => {
                const isCurrentDay = index + 1 === state.dailyStreak;
                const isPast = index + 1 < state.dailyStreak;
                const isClaimed = isPast || (isCurrentDay && !canClaim);
                
                return (
                  <motion.div
                    key={day.day}
                    className={`p-2 rounded-lg text-center ${
                      isCurrentDay 
                        ? 'bg-primary/20 border-2 border-primary scale-110' 
                        : isPast 
                          ? 'bg-emerald/20 border border-emerald/50' 
                          : 'bg-secondary/30 border border-border'
                    }`}
                    animate={isCurrentDay ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <span className="text-lg">{isClaimed ? '✓' : day.icon}</span>
                    <p className="text-[8px] text-muted-foreground mt-1">D{day.day}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Reward Display */}
            <div className="text-center mb-6 p-4 bg-secondary/30 rounded-xl">
              <p className="text-muted-foreground text-sm">Today's Reward</p>
              <p className="font-display text-3xl font-bold text-emerald text-glow-emerald">
                +{dailyRewards[state.dailyStreak - 1]?.reward.toLocaleString() || 100}
              </p>
              <p className="text-muted-foreground text-xs">coins</p>
            </div>

            {/* Claim Button */}
            <Button
              onClick={handleClaim}
              disabled={!canClaim}
              className="w-full bg-gradient-purple hover:opacity-90 font-display text-lg py-6 glow-purple"
            >
              {canClaim ? 'Claim Reward!' : 'Claimed ✓'}
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
