import { useState } from 'react';
import { motion } from 'framer-motion';
import { BottomTabBar } from '@/components/layout/BottomTabBar';
import { TopNavBar, MobileHeader } from '@/components/layout/TopNavBar';
import { MiningCore } from '@/components/game/MiningCore';
import { BalanceDisplay } from '@/components/game/BalanceDisplay';
import { ShopSection } from '@/components/game/ShopSection';
import { GuildSection } from '@/components/game/GuildSection';
import { MarketSection } from '@/components/game/MarketSection';
import { ProfileSection } from '@/components/game/ProfileSection';
import { DailyStreakModal } from '@/components/game/DailyStreakModal';
import { LuckySpinWheel } from '@/components/game/LuckySpinWheel';
import { ForgeSection } from '@/components/game/ForgeSection';
import { LeaderboardSection } from '@/components/game/LeaderboardSection';
import { SoundToggle } from '@/components/layout/SoundToggle';

const Index = () => {
  const [activeTab, setActiveTab] = useState('mine');

  return (
    <div className="min-h-screen bg-background cyber-grid relative overflow-hidden">
      {/* Background glow effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald/10 rounded-full blur-3xl" />
      </div>

      {/* Navigation */}
      <TopNavBar activeTab={activeTab} onTabChange={setActiveTab} />
      <MobileHeader />
      <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Sound Toggle */}
      <SoundToggle />

      {/* Daily Streak Modal */}
      <DailyStreakModal />

      {/* Main Content */}
      <main className="relative z-10 pt-16 md:pt-20 pb-20 md:pb-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'mine' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Balance */}
                <div className="lg:col-span-1 order-2 lg:order-1">
                  <BalanceDisplay />
                </div>

                {/* Center Column - Mining Core */}
                <div className="lg:col-span-1 order-1 lg:order-2 flex flex-col items-center">
                  <MiningCore />
                </div>

                {/* Right Column - Lucky Spin */}
                <div className="lg:col-span-1 order-3">
                  <LuckySpinWheel />
                </div>
              </div>
            )}

            {activeTab === 'shop' && <ShopSection />}
            {activeTab === 'forge' && <ForgeSection />}
            {activeTab === 'guild' && <GuildSection />}
            {activeTab === 'market' && <MarketSection />}
            {activeTab === 'leaderboard' && <LeaderboardSection />}
            {activeTab === 'profile' && <ProfileSection />}
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Index;
