import { useGame } from '@/contexts/GameContext';
import { useCallback, useRef, useEffect } from 'react';

// Audio context singleton for better performance
let audioContext: AudioContext | null = null;

const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

// Sound generator functions using Web Audio API
const createOscillatorSound = (
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue: number = 0.3
) => {
  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  
  gainNode.gain.setValueAtTime(gainValue, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
  
  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + duration);
};

export function useGameSounds() {
  const { state } = useGame();
  const tickIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const playMineSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    // Mechanical click/hit sound - quick attack with metallic overtone
    const ctx = getAudioContext();
    
    // Main click
    createOscillatorSound(800, 0.08, 'square', 0.15);
    
    // Metallic overtone
    setTimeout(() => {
      createOscillatorSound(1200, 0.05, 'triangle', 0.1);
    }, 20);
  }, [state.soundEnabled]);

  const playPurchaseSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    // Cha-ching coin sound - rising tones
    const ctx = getAudioContext();
    
    // First coin
    createOscillatorSound(1000, 0.1, 'sine', 0.2);
    
    // Second coin (higher)
    setTimeout(() => {
      createOscillatorSound(1400, 0.1, 'sine', 0.2);
    }, 80);
    
    // Third coin (highest)
    setTimeout(() => {
      createOscillatorSound(1800, 0.15, 'sine', 0.25);
    }, 160);
  }, [state.soundEnabled]);

  const playSpinTickSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    // Quick tick sound
    createOscillatorSound(600, 0.03, 'square', 0.1);
  }, [state.soundEnabled]);

  const playSpinWinSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    // Fanfare sound - ascending triumphant tones
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
      setTimeout(() => {
        createOscillatorSound(freq, 0.3, 'sine', 0.25);
      }, i * 120);
    });
  }, [state.soundEnabled]);

  const playSpinLoseSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    // Descending sad tones
    createOscillatorSound(400, 0.2, 'sine', 0.15);
    setTimeout(() => {
      createOscillatorSound(300, 0.3, 'sine', 0.12);
    }, 150);
  }, [state.soundEnabled]);

  const playFusionStartSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    // Energy charging hum
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(100, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 1);
    
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.8);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 1.2);
  }, [state.soundEnabled]);

  const playFusionCompleteSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    // Explosion/success burst
    const ctx = getAudioContext();
    
    // White noise burst for explosion
    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const gainNode = ctx.createGain();
    noise.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    
    noise.start(ctx.currentTime);
    
    // Triumphant chord
    setTimeout(() => {
      createOscillatorSound(523, 0.4, 'sine', 0.2); // C
      createOscillatorSound(659, 0.4, 'sine', 0.15); // E
      createOscillatorSound(784, 0.4, 'sine', 0.15); // G
    }, 100);
  }, [state.soundEnabled]);

  const startSpinTickLoop = useCallback((duration: number, onTick: () => void) => {
    if (tickIntervalRef.current) {
      clearInterval(tickIntervalRef.current);
    }
    
    let elapsed = 0;
    const baseInterval = 50;
    
    const tick = () => {
      if (elapsed >= duration) {
        if (tickIntervalRef.current) {
          clearInterval(tickIntervalRef.current);
          tickIntervalRef.current = null;
        }
        return;
      }
      
      playSpinTickSound();
      onTick();
      elapsed += baseInterval;
      
      // Slow down ticks as we approach the end
      const progress = elapsed / duration;
      const nextInterval = baseInterval + Math.pow(progress, 3) * 200;
      
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current);
      }
      
      if (elapsed < duration) {
        tickIntervalRef.current = setTimeout(tick, nextInterval);
      }
    };
    
    tickIntervalRef.current = setTimeout(tick, baseInterval);
  }, [playSpinTickSound]);

  useEffect(() => {
    return () => {
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current);
      }
    };
  }, []);

  return {
    playMineSound,
    playPurchaseSound,
    playSpinTickSound,
    playSpinWinSound,
    playSpinLoseSound,
    playFusionStartSound,
    playFusionCompleteSound,
    startSpinTickLoop,
  };
}
