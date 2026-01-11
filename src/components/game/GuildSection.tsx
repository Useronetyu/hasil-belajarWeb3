import { motion } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { Users, Swords, Trophy, Shield, Crown, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { Progress } from '@/components/ui/progress';

export function GuildSection() {
  const { state, joinGuild, addGuildContribution } = useGame();
  const [bossHP, setBossHP] = useState(100000);
  const [maxBossHP] = useState(100000);
  const [raidActive, setRaidActive] = useState(false);
  const [raidTimer, setRaidTimer] = useState(60);
  const [guildDamage, setGuildDamage] = useState(0);

  // Raid timer
  useEffect(() => {
    if (raidActive && raidTimer > 0) {
      const timer = setInterval(() => {
        setRaidTimer(prev => prev - 1);
        // Simulate guild damage
        const damage = Math.floor(Math.random() * 2000) + 500;
        setGuildDamage(prev => prev + damage);
        setBossHP(prev => Math.max(0, prev - damage));
      }, 1000);
      return () => clearInterval(timer);
    } else if (raidTimer === 0) {
      setRaidActive(false);
    }
  }, [raidActive, raidTimer]);

  const startRaid = () => {
    setBossHP(maxBossHP);
    setRaidTimer(60);
    setGuildDamage(0);
    setRaidActive(true);
  };

  const attackBoss = () => {
    const damage = state.clickMultiplier * state.globalMultiplier * 10;
    setBossHP(prev => Math.max(0, prev - damage));
    addGuildContribution(damage);
  };

  const guilds = [
    { name: 'Cyber Knights', members: 1234, power: '2.5M', icon: '⚔️' },
    { name: 'Digital Dragons', members: 987, power: '1.8M', icon: '🐉' },
    { name: 'Neon Wolves', members: 756, power: '1.2M', icon: '🐺' },
  ];

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Current Guild or Join Section */}
      {state.guildName ? (
        <motion.div
          className="glass rounded-2xl p-6 border border-primary/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-purple flex items-center justify-center text-3xl glow-purple">
              ⚔️
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-foreground">{state.guildName}</h2>
              <p className="text-muted-foreground">Your Contribution: {state.guildContribution.toLocaleString()}</p>
            </div>
            <div className="ml-auto flex items-center gap-2 px-3 py-1 rounded-full bg-emerald/20 text-emerald">
              <Shield className="w-4 h-4" />
              <span className="font-display text-sm">Member</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center p-3 bg-secondary/30 rounded-xl">
              <Users className="w-5 h-5 mx-auto text-primary mb-1" />
              <p className="text-lg font-display font-bold text-foreground">1,234</p>
              <p className="text-xs text-muted-foreground">Members</p>
            </div>
            <div className="text-center p-3 bg-secondary/30 rounded-xl">
              <Trophy className="w-5 h-5 mx-auto text-gold mb-1" />
              <p className="text-lg font-display font-bold text-foreground">#12</p>
              <p className="text-xs text-muted-foreground">Rank</p>
            </div>
            <div className="text-center p-3 bg-secondary/30 rounded-xl">
              <Flame className="w-5 h-5 mx-auto text-destructive mb-1" />
              <p className="text-lg font-display font-bold text-foreground">2.5M</p>
              <p className="text-xs text-muted-foreground">Power</p>
            </div>
          </div>
        </motion.div>
      ) : (
        <div>
          <h2 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Join a Guild
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {guilds.map((guild, index) => (
              <motion.div
                key={guild.name}
                className="glass rounded-xl p-4 border border-border hover:border-primary/50 transition-all cursor-pointer"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => joinGuild(guild.name)}
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl">{guild.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-display font-bold text-foreground">{guild.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {guild.members.toLocaleString()} members · {guild.power} power
                    </p>
                  </div>
                  <Button size="sm" className="bg-gradient-purple hover:opacity-90 font-display">
                    Join
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Boss Raid Section */}
      <motion.div
        className="glass rounded-2xl p-6 border border-destructive/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Swords className="w-5 h-5 text-destructive" />
            Boss Raid
          </h2>
          {raidActive && (
            <div className="px-3 py-1 rounded-full bg-destructive/20 text-destructive font-display text-sm animate-pulse">
              {raidTimer}s remaining
            </div>
          )}
        </div>

        {/* Cyber Dragon Boss */}
        <div className="relative bg-secondary/30 rounded-xl p-6 mb-4">
          <div className="text-center mb-4">
            <span className="text-6xl animate-float">🐉</span>
            <h3 className="font-display text-lg font-bold text-foreground mt-2">Cyber Dragon</h3>
          </div>
          
          {/* HP Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">HP</span>
              <span className="text-destructive font-display">
                {bossHP.toLocaleString()} / {maxBossHP.toLocaleString()}
              </span>
            </div>
            <Progress 
              value={(bossHP / maxBossHP) * 100} 
              className="h-4 bg-secondary"
            />
          </div>

          {raidActive && (
            <div className="mt-4 text-center text-sm text-muted-foreground">
              Guild Damage: <span className="text-primary font-bold">{guildDamage.toLocaleString()}</span>
            </div>
          )}
        </div>

        {raidActive ? (
          <Button
            onClick={attackBoss}
            className="w-full bg-gradient-to-r from-destructive to-cyber-pink hover:opacity-90 font-display text-lg py-6"
            disabled={bossHP <= 0}
          >
            <Swords className="w-5 h-5 mr-2" />
            {bossHP <= 0 ? 'Victory! Loot Claimed!' : 'Attack!'}
          </Button>
        ) : (
          <Button
            onClick={startRaid}
            disabled={!state.guildName}
            className="w-full bg-gradient-purple hover:opacity-90 font-display text-lg py-6"
          >
            <Crown className="w-5 h-5 mr-2" />
            {state.guildName ? 'Start Raid' : 'Join Guild to Raid'}
          </Button>
        )}
      </motion.div>
    </div>
  );
}
