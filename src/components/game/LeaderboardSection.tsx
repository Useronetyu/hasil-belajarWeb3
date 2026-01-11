import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, Star, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGame } from '@/contexts/GameContext';

interface LeaderboardEntry {
  rank: number;
  address: string;
  totalMined: number;
  badges: string[];
  isCurrentUser?: boolean;
}

// Simulated leaderboard data
const generateLeaderboard = (userTotalMined: number): LeaderboardEntry[] => {
  const baseEntries: LeaderboardEntry[] = [
    { rank: 1, address: '0x1234...5678', totalMined: 2500000, badges: ['👑', '💎', '🔥'] },
    { rank: 2, address: '0xABCD...EF01', totalMined: 1800000, badges: ['💎', '⚡'] },
    { rank: 3, address: '0x9876...5432', totalMined: 1200000, badges: ['💎'] },
    { rank: 4, address: '0xDEAD...BEEF', totalMined: 950000, badges: ['⚡'] },
    { rank: 5, address: '0xCAFE...BABE', totalMined: 720000, badges: ['⚡'] },
    { rank: 6, address: '0xFACE...FEED', totalMined: 580000, badges: [] },
    { rank: 7, address: '0xBEEF...CAFE', totalMined: 420000, badges: [] },
    { rank: 8, address: '0xC0DE...HACK', totalMined: 350000, badges: [] },
    { rank: 9, address: '0xDATA...BASE', totalMined: 280000, badges: [] },
    { rank: 10, address: '0xNODE...MINE', totalMined: 210000, badges: [] },
  ];

  // Find user's rank based on their total mined
  let userRank = 11;
  for (let i = 0; i < baseEntries.length; i++) {
    if (userTotalMined > baseEntries[i].totalMined) {
      userRank = i + 1;
      break;
    }
  }

  // If user is in top 10, insert them
  if (userRank <= 10) {
    const userEntry: LeaderboardEntry = {
      rank: userRank,
      address: '0xYOU...HERE',
      totalMined: userTotalMined,
      badges: userTotalMined >= 100000 ? ['🌟'] : [],
      isCurrentUser: true,
    };

    // Insert user and shift others down
    const result: LeaderboardEntry[] = [];
    let inserted = false;
    
    for (let i = 0; i < baseEntries.length && result.length < 10; i++) {
      if (!inserted && userRank === i + 1) {
        result.push(userEntry);
        inserted = true;
      }
      if (result.length < 10) {
        result.push({ ...baseEntries[i], rank: result.length + 1 });
      }
    }
    
    return result;
  }

  // User is not in top 10, add them at the end as a special entry
  return [
    ...baseEntries,
    {
      rank: userRank,
      address: '0xYOU...HERE',
      totalMined: userTotalMined,
      badges: userTotalMined >= 10000 ? ['🌟'] : [],
      isCurrentUser: true,
    },
  ];
};

const getRankStyle = (rank: number) => {
  switch (rank) {
    case 1:
      return {
        bg: 'bg-gradient-to-r from-gold/20 to-gold/5',
        border: 'border-gold/50',
        text: 'text-gold',
        icon: Crown,
        glow: 'glow-gold',
      };
    case 2:
      return {
        bg: 'bg-gradient-to-r from-slate-400/20 to-slate-400/5',
        border: 'border-slate-400/50',
        text: 'text-slate-300',
        icon: Medal,
        glow: '',
      };
    case 3:
      return {
        bg: 'bg-gradient-to-r from-amber-700/20 to-amber-700/5',
        border: 'border-amber-700/50',
        text: 'text-amber-600',
        icon: Medal,
        glow: '',
      };
    default:
      return {
        bg: 'bg-secondary/30',
        border: 'border-border',
        text: 'text-muted-foreground',
        icon: Star,
        glow: '',
      };
  }
};

export function LeaderboardSection() {
  const { state } = useGame();
  const leaderboard = generateLeaderboard(state.totalMined);

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-3 mb-4"
        >
          <Trophy className="w-8 h-8 text-gold" />
          <h2 className="font-display text-3xl font-bold text-foreground">
            Top Miners
          </h2>
          <Trophy className="w-8 h-8 text-gold" />
        </motion.div>
        <p className="text-muted-foreground">
          The most prolific crypto miners in the network
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <motion.div
          className="glass rounded-xl p-4 border border-gold/30"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-3">
            <Crown className="w-8 h-8 text-gold" />
            <div>
              <p className="text-muted-foreground text-sm">Leading Miner</p>
              <p className="font-display text-lg font-bold text-gold">
                {leaderboard[0]?.totalMined.toLocaleString()} coins
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="glass rounded-xl p-4 border border-primary/30"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-primary" />
            <div>
              <p className="text-muted-foreground text-sm">Your Rank</p>
              <p className="font-display text-lg font-bold text-primary">
                #{leaderboard.find(e => e.isCurrentUser)?.rank || '??'}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="glass rounded-xl p-4 border border-emerald/30"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-3">
            <Wallet className="w-8 h-8 text-emerald" />
            <div>
              <p className="text-muted-foreground text-sm">Your Total</p>
              <p className="font-display text-lg font-bold text-emerald">
                {state.totalMined.toLocaleString()} coins
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Leaderboard Table */}
      <motion.div
        className="glass rounded-2xl border border-border overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        {/* Header */}
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-border bg-secondary/30">
          <div className="col-span-2 text-muted-foreground text-sm font-medium">Rank</div>
          <div className="col-span-5 text-muted-foreground text-sm font-medium">Wallet</div>
          <div className="col-span-3 text-muted-foreground text-sm font-medium text-right">Total Mined</div>
          <div className="col-span-2 text-muted-foreground text-sm font-medium text-center">Badges</div>
        </div>

        {/* Entries */}
        <div className="divide-y divide-border">
          {leaderboard.map((entry, index) => {
            const style = getRankStyle(entry.rank);
            const Icon = style.icon;
            
            return (
              <motion.div
                key={`${entry.address}-${entry.rank}`}
                className={cn(
                  "grid grid-cols-12 gap-4 p-4 items-center transition-all",
                  style.bg,
                  entry.isCurrentUser && "border-l-4 border-l-primary",
                  entry.rank <= 3 && style.glow
                )}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ backgroundColor: 'hsl(var(--secondary) / 0.5)' }}
              >
                {/* Rank */}
                <div className="col-span-2 flex items-center gap-2">
                  {entry.rank <= 3 ? (
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center",
                      entry.rank === 1 && "bg-gold/20",
                      entry.rank === 2 && "bg-slate-400/20",
                      entry.rank === 3 && "bg-amber-700/20"
                    )}>
                      <Icon className={cn("w-5 h-5", style.text)} />
                    </div>
                  ) : (
                    <span className={cn("font-display font-bold text-lg", style.text)}>
                      #{entry.rank}
                    </span>
                  )}
                </div>

                {/* Address */}
                <div className="col-span-5">
                  <span className={cn(
                    "font-mono text-sm",
                    entry.isCurrentUser ? "text-primary font-bold" : "text-foreground"
                  )}>
                    {entry.isCurrentUser ? (
                      <span className="flex items-center gap-2">
                        {entry.address}
                        <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                          You
                        </span>
                      </span>
                    ) : (
                      entry.address
                    )}
                  </span>
                </div>

                {/* Total Mined */}
                <div className="col-span-3 text-right">
                  <span className={cn(
                    "font-display font-bold",
                    entry.rank === 1 && "text-gold text-glow-gold",
                    entry.rank === 2 && "text-slate-300",
                    entry.rank === 3 && "text-amber-600",
                    entry.rank > 3 && "text-foreground"
                  )}>
                    {entry.totalMined.toLocaleString()}
                  </span>
                </div>

                {/* Badges */}
                <div className="col-span-2 flex items-center justify-center gap-1">
                  {entry.badges.length > 0 ? (
                    entry.badges.map((badge, i) => (
                      <span key={i} className="text-lg">{badge}</span>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-sm">-</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div
        className="glass rounded-xl p-4 border border-border"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <h4 className="font-display font-bold text-foreground mb-3">Achievement Badges</h4>
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-lg">👑</span>
            <span className="text-muted-foreground">All-Time Leader</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">💎</span>
            <span className="text-muted-foreground">1M+ Mined</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">⚡</span>
            <span className="text-muted-foreground">500K+ Mined</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">🔥</span>
            <span className="text-muted-foreground">7-Day Streak</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">🌟</span>
            <span className="text-muted-foreground">Rising Star</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
