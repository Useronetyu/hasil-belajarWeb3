import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { cn } from '@/lib/utils';

export function SoundToggle() {
  const { state, toggleSound } = useGame();

  return (
    <motion.button
      className={cn(
        "fixed bottom-24 md:bottom-4 right-4 z-50 w-10 h-10 rounded-full flex items-center justify-center transition-all",
        "glass border",
        state.soundEnabled 
          ? "border-primary/50 text-primary" 
          : "border-muted text-muted-foreground"
      )}
      onClick={toggleSound}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      title={state.soundEnabled ? "Mute sounds" : "Unmute sounds"}
    >
      {state.soundEnabled ? (
        <Volume2 className="w-5 h-5" />
      ) : (
        <VolumeX className="w-5 h-5" />
      )}
    </motion.button>
  );
}
