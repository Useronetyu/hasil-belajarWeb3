import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame, InventoryItem } from '@/contexts/GameContext';
import { Flame, Sparkles, Package, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useGameSounds } from '@/hooks/useSound';

interface DraggableItemProps {
  item: InventoryItem;
  onDragStart: (item: InventoryItem) => void;
  onDragEnd: () => void;
  isDragging: boolean;
}

function DraggableItem({ item, onDragStart, onDragEnd, isDragging }: DraggableItemProps) {
  return (
    <motion.div
      className={cn(
        "p-3 rounded-xl border cursor-grab active:cursor-grabbing transition-all",
        "bg-secondary/50 border-border hover:border-primary/50",
        isDragging && "opacity-50 scale-95"
      )}
      draggable
      onDragStart={() => onDragStart(item)}
      onDragEnd={onDragEnd}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      layout
    >
      <div className="text-2xl mb-1">{item.icon}</div>
      <p className="text-xs font-medium text-foreground truncate">{item.name}</p>
      <p className={cn(
        "text-[10px] capitalize",
        item.rarity === 'legendary' && "text-gold",
        item.rarity === 'epic' && "text-primary",
        item.rarity === 'rare' && "text-cyber-blue",
        item.rarity === 'common' && "text-muted-foreground"
      )}>
        {item.rarity}
      </p>
      <p className="text-[10px] text-muted-foreground">x{item.quantity}</p>
    </motion.div>
  );
}

// Crafting recipes
const recipes = [
  {
    id: 'legendary-pickaxe',
    name: 'Legendary Pickaxe',
    icon: '⛏️',
    rarity: 'legendary' as const,
    ingredients: [
      { id: 'ore-crystal', quantity: 3 },
      { id: 'ore-gold', quantity: 2 },
    ],
    result: {
      id: 'item-legendary-pickaxe',
      name: 'Legendary Pickaxe',
      type: 'equipment' as const,
      rarity: 'legendary' as const,
      quantity: 1,
      icon: '⛏️',
    },
  },
  {
    id: 'epic-helmet',
    name: 'Epic Cyber Helmet',
    icon: '🪖',
    rarity: 'epic' as const,
    ingredients: [
      { id: 'ore-iron', quantity: 5 },
      { id: 'ore-crystal', quantity: 1 },
    ],
    result: {
      id: 'item-epic-helmet',
      name: 'Epic Cyber Helmet',
      type: 'equipment' as const,
      rarity: 'epic' as const,
      quantity: 1,
      icon: '🪖',
    },
  },
  {
    id: 'power-core',
    name: 'Power Core',
    icon: '💎',
    rarity: 'epic' as const,
    ingredients: [
      { id: 'ore-crystal', quantity: 5 },
    ],
    result: {
      id: 'item-power-core',
      name: 'Power Core',
      type: 'equipment' as const,
      rarity: 'epic' as const,
      quantity: 1,
      icon: '💎',
    },
  },
];

// Sample resources (these would normally come from game state)
const sampleResources: InventoryItem[] = [
  { id: 'ore-iron', name: 'Iron Ore', type: 'resource', rarity: 'common', quantity: 10, icon: '🪨' },
  { id: 'ore-gold', name: 'Gold Ore', type: 'resource', rarity: 'rare', quantity: 5, icon: '🥇' },
  { id: 'ore-crystal', name: 'Crystal Shard', type: 'resource', rarity: 'epic', quantity: 8, icon: '💠' },
  { id: 'ore-diamond', name: 'Raw Diamond', type: 'resource', rarity: 'legendary', quantity: 2, icon: '💎' },
];

export function ForgeSection() {
  const { addInventoryItem, state } = useGame();
  const { playFusionStartSound, playFusionCompleteSound } = useGameSounds();
  
  const [fusionSlots, setFusionSlots] = useState<InventoryItem[]>([]);
  const [draggingItem, setDraggingItem] = useState<InventoryItem | null>(null);
  const [isFusing, setIsFusing] = useState(false);
  const [showFusionBurst, setShowFusionBurst] = useState(false);
  const [fusionResult, setFusionResult] = useState<InventoryItem | null>(null);
  
  // Combine sample resources with inventory resources
  const resources = [...sampleResources, ...state.inventory.filter(i => i.type === 'resource')];
  
  const handleDragStart = useCallback((item: InventoryItem) => {
    setDraggingItem(item);
  }, []);
  
  const handleDragEnd = useCallback(() => {
    setDraggingItem(null);
  }, []);
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (draggingItem && fusionSlots.length < 4) {
      // Check if already in slots
      const existingIndex = fusionSlots.findIndex(s => s.id === draggingItem.id);
      if (existingIndex === -1) {
        setFusionSlots(prev => [...prev, { ...draggingItem, quantity: 1 }]);
      } else {
        // Increase quantity if already there
        setFusionSlots(prev => prev.map((s, i) => 
          i === existingIndex ? { ...s, quantity: Math.min(s.quantity + 1, draggingItem.quantity) } : s
        ));
      }
    }
    setDraggingItem(null);
  }, [draggingItem, fusionSlots]);
  
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);
  
  const removeFromSlot = useCallback((index: number) => {
    setFusionSlots(prev => prev.filter((_, i) => i !== index));
  }, []);
  
  const clearSlots = useCallback(() => {
    setFusionSlots([]);
  }, []);
  
  // Check if current slots match any recipe
  const matchingRecipe = recipes.find(recipe => {
    return recipe.ingredients.every(ingredient => {
      const slot = fusionSlots.find(s => s.id === ingredient.id);
      return slot && slot.quantity >= ingredient.quantity;
    });
  });
  
  const handleFusion = async () => {
    if (!matchingRecipe) return;
    
    setIsFusing(true);
    playFusionStartSound();
    
    // Fusion animation duration
    await new Promise(r => setTimeout(r, 1500));
    
    // Show burst effect
    setShowFusionBurst(true);
    playFusionCompleteSound();
    
    await new Promise(r => setTimeout(r, 500));
    
    setShowFusionBurst(false);
    setFusionResult(matchingRecipe.result);
    
    // Add to inventory
    addInventoryItem(matchingRecipe.result);
    
    // Clear slots
    setFusionSlots([]);
    setIsFusing(false);
    
    toast.success(`🎉 Crafted ${matchingRecipe.result.name}!`);
    
    // Clear result after showing
    setTimeout(() => {
      setFusionResult(null);
    }, 3000);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <div className="text-center mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground flex items-center justify-center gap-2">
          <Flame className="w-6 h-6 text-primary" />
          The Forge
          <Flame className="w-6 h-6 text-primary" />
        </h2>
        <p className="text-muted-foreground text-sm mt-2">
          Drag resources to the fusion chamber to craft powerful items
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resources Inventory */}
        <div className="glass rounded-2xl p-4 border border-border">
          <h3 className="font-display font-bold text-foreground mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald" />
            Resources
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {resources.map((item) => (
              <DraggableItem
                key={item.id}
                item={item}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                isDragging={draggingItem?.id === item.id}
              />
            ))}
          </div>
        </div>

        {/* Fusion Chamber */}
        <div className="glass rounded-2xl p-6 border border-primary/30 relative overflow-hidden">
          {/* Background effects */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
          
          <h3 className="font-display font-bold text-foreground mb-4 flex items-center gap-2 justify-center relative z-10">
            <Sparkles className="w-4 h-4 text-primary" />
            Fusion Chamber
          </h3>
          
          {/* Fusion Burst Effect */}
          <AnimatePresence>
            {showFusionBurst && (
              <motion.div
                className="absolute inset-0 z-20 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="absolute inset-0 bg-primary/30"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 0.5 }}
                />
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-4 h-4 bg-primary rounded-full"
                    initial={{ scale: 0, x: 0, y: 0 }}
                    animate={{
                      scale: [0, 1, 0],
                      x: Math.cos((i / 12) * Math.PI * 2) * 150,
                      y: Math.sin((i / 12) * Math.PI * 2) * 150,
                    }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Drop Zone */}
          <motion.div
            className={cn(
              "relative z-10 min-h-[200px] rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-4 transition-colors",
              draggingItem ? "border-primary bg-primary/10" : "border-border",
              isFusing && "animate-pulse border-gold"
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            animate={isFusing ? { 
              boxShadow: [
                '0 0 20px hsl(var(--primary) / 0.3)',
                '0 0 60px hsl(var(--primary) / 0.6)',
                '0 0 20px hsl(var(--primary) / 0.3)',
              ]
            } : {}}
            transition={{ duration: 0.5, repeat: isFusing ? Infinity : 0 }}
          >
            {fusionSlots.length === 0 && !fusionResult ? (
              <div className="text-center text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Drop resources here</p>
              </div>
            ) : fusionResult ? (
              <motion.div
                className="text-center"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', bounce: 0.5 }}
              >
                <div className="text-6xl mb-2">{fusionResult.icon}</div>
                <p className="font-display font-bold text-gold text-lg">{fusionResult.name}</p>
                <p className="text-emerald text-sm">Added to inventory!</p>
              </motion.div>
            ) : (
              <div className="flex flex-wrap gap-3 justify-center">
                <AnimatePresence>
                  {fusionSlots.map((item, index) => (
                    <motion.div
                      key={`${item.id}-${index}`}
                      className="relative p-3 rounded-xl bg-secondary/80 border border-primary/30"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ 
                        scale: 1, 
                        rotate: 0,
                        y: isFusing ? [0, -10, 0] : 0,
                      }}
                      exit={{ scale: 0, rotate: 180 }}
                      transition={{ 
                        type: 'spring', 
                        bounce: 0.4,
                        y: { duration: 0.5, repeat: isFusing ? Infinity : 0 }
                      }}
                    >
                      <button
                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                        onClick={() => removeFromSlot(index)}
                        disabled={isFusing}
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <div className="text-2xl">{item.icon}</div>
                      <p className="text-xs text-center mt-1">x{item.quantity}</p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
          
          {/* Actions */}
          <div className="flex gap-2 mt-4 relative z-10">
            <Button
              variant="outline"
              onClick={clearSlots}
              disabled={fusionSlots.length === 0 || isFusing}
              className="flex-1"
            >
              Clear
            </Button>
            <Button
              onClick={handleFusion}
              disabled={!matchingRecipe || isFusing}
              className={cn(
                "flex-1 font-display",
                matchingRecipe ? "bg-gradient-purple glow-purple" : "bg-secondary"
              )}
            >
              {isFusing ? (
                <>
                  <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                  Fusing...
                </>
              ) : (
                <>
                  <Flame className="w-4 h-4 mr-2" />
                  Combine
                </>
              )}
            </Button>
          </div>
          
          {matchingRecipe && !isFusing && (
            <motion.p 
              className="text-center text-emerald text-sm mt-3 relative z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              Ready to craft: {matchingRecipe.name}!
            </motion.p>
          )}
        </div>

        {/* Recipes */}
        <div className="glass rounded-2xl p-4 border border-border">
          <h3 className="font-display font-bold text-foreground mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold" />
            Recipes
          </h3>
          <div className="space-y-3">
            {recipes.map((recipe) => (
              <div
                key={recipe.id}
                className="p-3 rounded-xl bg-secondary/30 border border-border"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{recipe.icon}</span>
                  <span className={cn(
                    "font-display font-bold text-sm",
                    recipe.rarity === 'legendary' && "text-gold",
                    recipe.rarity === 'epic' && "text-primary"
                  )}>
                    {recipe.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {recipe.ingredients.map((ing, i) => {
                    const resource = resources.find(r => r.id === ing.id);
                    return (
                      <span key={ing.id} className="flex items-center gap-1">
                        {i > 0 && <span>+</span>}
                        <span>{resource?.icon}</span>
                        <span>x{ing.quantity}</span>
                      </span>
                    );
                  })}
                  <ArrowRight className="w-3 h-3" />
                  <span>{recipe.icon}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
