import { Wallet, Flame, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface TopNavBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'mine', label: 'Mine' },
  { id: 'shop', label: 'Shop' },
  { id: 'forge', label: 'Forge' },
  { id: 'guild', label: 'Guild' },
  { id: 'market', label: 'Market' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'profile', label: 'Profile' },
];

export function TopNavBar({ activeTab, onTabChange }: TopNavBarProps) {
  return (
    <header className="hidden md:block fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-purple flex items-center justify-center glow-purple">
              <span className="text-xl">⛏️</span>
            </div>
            <span className="font-display text-xl font-bold text-foreground">
              CryptoMiner<span className="text-primary">Pro</span>
            </span>
          </div>

          <nav className="flex items-center gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "px-3 py-2 rounded-lg transition-all duration-200 font-medium text-sm",
                  activeTab === tab.id 
                    ? "bg-primary/20 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <Button className="bg-gradient-purple hover:opacity-90 font-display">
            <Wallet className="w-4 h-4 mr-2" />
            Connect Wallet
          </Button>
        </div>
      </div>
    </header>
  );
}

export function MobileHeader() {
  return (
    <header className="md:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-purple flex items-center justify-center">
            <span className="text-lg">⛏️</span>
          </div>
          <span className="font-display text-lg font-bold text-foreground">
            Crypto<span className="text-primary">Pro</span>
          </span>
        </div>

        <Button size="sm" className="bg-gradient-purple hover:opacity-90 text-xs px-3">
          <Wallet className="w-3 h-3 mr-1" />
          Connect
        </Button>
      </div>
    </header>
  );
}
