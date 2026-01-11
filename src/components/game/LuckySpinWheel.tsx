import { motion, useAnimation, useMotionValue, useTransform } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useState, useRef, useEffect } from 'react';
import { Disc3, Sparkles, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useGameSounds } from '@/hooks/useSound';

const wheelSegments = [
  { label: '10', value: 10, color: 'hsl(var(--secondary))' },
  { label: '50', value: 50, color: 'hsl(var(--primary) / 0.4)' },
  { label: '100', value: 100, color: 'hsl(var(--secondary))' },
  { label: '250', value: 250, color: 'hsl(var(--primary) / 0.4)' },
  { label: 'JACKPOT', value: 5000, color: 'hsl(var(--gold) / 0.5)' },
  { label: '25', value: 25, color: 'hsl(var(--secondary))' },
  { label: '75', value: 75, color: 'hsl(var(--primary) / 0.4)' },
  { label: 'NOTHING', value: 0, color: 'hsl(var(--destructive) / 0.4)' },
];

export function LuckySpinWheel() {
  const { state, spendCoins, spinResult } = useGame();
  const { playSpinTickSound, playSpinWinSound, playSpinLoseSound } = useGameSounds();
  const [isSpinning, setIsSpinning] = useState(false);
  const [tickerBump, setTickerBump] = useState(0);
  const spinCost = 100;
  
  const rotation = useMotionValue(0);
  const controls = useAnimation();
  const lastSegmentRef = useRef(-1);

  // Track segment changes for tick sound
  useEffect(() => {
    const unsubscribe = rotation.on('change', (latest) => {
      if (!isSpinning) return;
      
      const segmentAngle = 360 / wheelSegments.length;
      const normalizedRotation = ((latest % 360) + 360) % 360;
      const currentSegment = Math.floor(normalizedRotation / segmentAngle);
      
      if (currentSegment !== lastSegmentRef.current) {
        lastSegmentRef.current = currentSegment;
        playSpinTickSound();
        setTickerBump(prev => prev + 1);
      }
    });
    
    return unsubscribe;
  }, [rotation, isSpinning, playSpinTickSound]);

  const handleSpin = async () => {
    if (state.balance < spinCost || isSpinning) return;
    
    const success = spendCoins(spinCost);
    if (!success) return;
    
    setIsSpinning(true);
    lastSegmentRef.current = -1;
    
    // Random result
    const randomIndex = Math.floor(Math.random() * wheelSegments.length);
    const segment = wheelSegments[randomIndex];
    
    // Calculate final rotation
    const segmentAngle = 360 / wheelSegments.length;
    const fullRotations = 360 * (6 + Math.random() * 4); // 6-10 full rotations
    
    // We want the winning segment to be at the TOP (where the pointer is)
    // The pointer points down, so the winning segment needs to be at the top of the wheel
    const segmentStartAngle = randomIndex * segmentAngle;
    const segmentMiddle = segmentStartAngle + segmentAngle / 2;
    const targetRotation = fullRotations + (360 - segmentMiddle);
    
    const currentRotation = rotation.get();
    
    // Animate with realistic deceleration
    await controls.start({
      rotate: currentRotation + targetRotation,
      transition: {
        duration: 5 + Math.random(),
        ease: [0.2, 0.0, 0.0, 1], // Custom ease-out curve for realistic deceleration
      },
    });
    
    rotation.set((currentRotation + targetRotation) % 360);
    
    // Show result
    if (segment.value > 0) {
      playSpinWinSound();
      spinResult(true, segment.value);
      if (segment.label === 'JACKPOT') {
        toast.success(`🎉 JACKPOT! You won ${segment.value.toLocaleString()} coins!`);
      } else {
        toast.success(`You won ${segment.value} coins!`);
      }
    } else {
      playSpinLoseSound();
      spinResult(false, 0);
      toast.error('Better luck next time!');
    }
    
    setIsSpinning(false);
  };

  return (
    <motion.div
      className="glass rounded-2xl p-6 border border-gold/20 mt-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2 mb-6 text-center justify-center">
        <Disc3 className="w-5 h-5 text-gold" />
        Lucky Spin
        <Sparkles className="w-5 h-5 text-gold" />
      </h3>

      {/* Wheel Container */}
      <div className="relative mx-auto w-64 h-64 mb-6">
        {/* Pointer/Ticker with bump animation */}
        <motion.div 
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10"
          animate={{ 
            rotate: isSpinning ? [0, -10, 10, -5, 5, 0] : 0,
            y: isSpinning ? [0, 2, 0] : 0
          }}
          transition={{ 
            duration: 0.1,
            repeat: isSpinning ? Infinity : 0,
            repeatType: 'loop'
          }}
          key={tickerBump}
        >
          <ChevronDown className="w-10 h-10 text-gold drop-shadow-lg" strokeWidth={4} />
        </motion.div>
        
        {/* Wheel SVG */}
        <motion.div
          className="w-full h-full"
          animate={controls}
          style={{ rotate: rotation }}
        >
          <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            {/* Wheel segments */}
            {wheelSegments.map((segment, index) => {
              const segmentAngle = 360 / wheelSegments.length;
              const startAngle = index * segmentAngle - 90; // Start from top
              const endAngle = startAngle + segmentAngle;
              
              const startRad = (startAngle * Math.PI) / 180;
              const endRad = (endAngle * Math.PI) / 180;
              
              const x1 = 100 + 95 * Math.cos(startRad);
              const y1 = 100 + 95 * Math.sin(startRad);
              const x2 = 100 + 95 * Math.cos(endRad);
              const y2 = 100 + 95 * Math.sin(endRad);
              
              const largeArc = segmentAngle > 180 ? 1 : 0;
              
              // Text position
              const midAngle = ((startAngle + endAngle) / 2 * Math.PI) / 180;
              const textX = 100 + 65 * Math.cos(midAngle);
              const textY = 100 + 65 * Math.sin(midAngle);
              const textRotation = (startAngle + endAngle) / 2 + 90;
              
              return (
                <g key={index}>
                  <path
                    d={`M 100 100 L ${x1} ${y1} A 95 95 0 ${largeArc} 1 ${x2} ${y2} Z`}
                    fill={segment.color}
                    stroke="hsl(var(--border))"
                    strokeWidth="1"
                  />
                  <text
                    x={textX}
                    y={textY}
                    fill="white"
                    fontSize={segment.label === 'JACKPOT' || segment.label === 'NOTHING' ? "7" : "10"}
                    fontWeight="bold"
                    fontFamily="Orbitron, sans-serif"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                  >
                    {segment.label}
                  </text>
                </g>
              );
            })}
            
            {/* Outer ring */}
            <circle
              cx="100"
              cy="100"
              r="97"
              fill="none"
              stroke="hsl(var(--gold))"
              strokeWidth="4"
              filter="url(#glow)"
            />
            
            {/* Inner decorative circles */}
            <circle
              cx="100"
              cy="100"
              r="30"
              fill="hsl(var(--background))"
              stroke="hsl(var(--gold))"
              strokeWidth="3"
            />
            <circle
              cx="100"
              cy="100"
              r="20"
              fill="url(#centerGradient)"
            />
            
            <defs>
              <radialGradient id="centerGradient">
                <stop offset="0%" stopColor="hsl(45, 93%, 58%)" />
                <stop offset="100%" stopColor="hsl(35, 95%, 40%)" />
              </radialGradient>
            </defs>
            
            {/* Center emoji */}
            <text
              x="100"
              y="105"
              fontSize="20"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              🎰
            </text>
          </svg>
        </motion.div>
        
        {/* Spinning glow effect */}
        {isSpinning && (
          <motion.div
            className="absolute inset-0 rounded-full"
            animate={{
              boxShadow: [
                '0 0 30px hsl(45, 93%, 58% / 0.3)',
                '0 0 60px hsl(45, 93%, 58% / 0.5)',
                '0 0 30px hsl(45, 93%, 58% / 0.3)',
              ],
            }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        )}
      </div>

      {/* Spin Button */}
      <div className="text-center">
        <p className="text-muted-foreground text-sm mb-3">
          Cost: <span className="text-gold font-display">{spinCost}</span> coins
        </p>
        <Button
          onClick={handleSpin}
          disabled={state.balance < spinCost || isSpinning}
          className="bg-gradient-gold hover:opacity-90 text-background font-display text-lg px-8 py-6"
        >
          {isSpinning ? (
            <Disc3 className="w-5 h-5 mr-2 animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5 mr-2" />
          )}
          {isSpinning ? 'Spinning...' : 'Spin!'}
        </Button>
      </div>
    </motion.div>
  );
}
