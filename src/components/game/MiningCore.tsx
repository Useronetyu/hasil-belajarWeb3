import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useState, useCallback } from 'react';
import { Zap } from 'lucide-react';
import { useGameSounds } from '@/hooks/useSound';

interface Particle {
  id: number;
  x: number;
  y: number;
}

export function MiningCore() {
  const { state, mine } = useGame();
  const { playMineSound } = useGameSounds();
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isPressed, setIsPressed] = useState(false);

  const handleMine = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    mine();
    playMineSound();
    
    // Create particle effect
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const newParticle: Particle = {
      id: Date.now() + Math.random(),
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
    
    setParticles(prev => [...prev, newParticle]);
    
    // Remove particle after animation
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== newParticle.id));
    }, 1000);
  }, [mine, playMineSound]);

  const mineAmount = state.clickMultiplier * state.globalMultiplier;

  return (
    <div className="relative flex flex-col items-center justify-center py-8">
      {/* Glow backdrop */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-64 h-64 md:w-80 md:h-80 bg-primary/20 rounded-full blur-3xl animate-pulse-glow" />
      </div>

      {/* Mining Button */}
      <motion.button
        className="relative w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-primary via-neon-purple to-cyber-pink mine-pulse cursor-pointer select-none touch-manipulation"
        whileTap={{ scale: 0.95 }}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onTouchStart={() => setIsPressed(true)}
        onTouchEnd={() => setIsPressed(false)}
        onClick={handleMine}
        animate={{
          boxShadow: isPressed 
            ? '0 0 60px hsl(263, 70%, 66% / 0.8), 0 0 120px hsl(263, 70%, 66% / 0.5), inset 0 0 30px hsl(0, 0%, 0% / 0.3)'
            : '0 0 30px hsl(263, 70%, 66% / 0.4), 0 0 60px hsl(263, 70%, 66% / 0.2)',
        }}
      >
        {/* Inner ring */}
        <div className="absolute inset-4 rounded-full border-2 border-primary-foreground/30 animate-spin-slow" />
        <div className="absolute inset-8 rounded-full border border-primary-foreground/20 animate-spin-slow" style={{ animationDirection: 'reverse' }} />
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Zap className="w-12 h-12 md:w-16 md:h-16 text-primary-foreground mb-2" />
          <span className="font-display text-lg md:text-xl text-primary-foreground font-bold">MINE</span>
          <span className="text-sm text-primary-foreground/70">+{mineAmount.toFixed(0)}</span>
        </div>

        {/* Particle effects */}
        <AnimatePresence>
          {particles.map(particle => (
            <motion.div
              key={particle.id}
              className="absolute pointer-events-none"
              initial={{ 
                x: particle.x - 20, 
                y: particle.y - 20, 
                opacity: 1, 
                scale: 1 
              }}
              animate={{ 
                y: particle.y - 100, 
                opacity: 0, 
                scale: 0.5 
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <span className="text-emerald font-display font-bold text-lg">
                +{mineAmount.toFixed(0)}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.button>

      {/* Stats below button */}
      <div className="mt-8 text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <span className="text-muted-foreground text-sm">Click Power:</span>
          <span className="text-primary font-display font-bold">{state.clickMultiplier}x</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <span className="text-muted-foreground text-sm">Global Bonus:</span>
          <span className="text-emerald font-display font-bold">{state.globalMultiplier.toFixed(1)}x</span>
        </div>
      </div>
    </div>
  );
}
