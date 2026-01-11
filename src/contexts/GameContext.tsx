import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

// Types
export interface Bot {
  id: string;
  name: string;
  level: number;
  miningRate: number;
  cost: number;
  icon: string;
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  multiplier: number;
  cost: number;
  purchased: boolean;
  icon: string;
}

export interface NFT {
  id: string;
  name: string;
  tier: 'bronze' | 'silver' | 'gold';
  requirement: number;
  minted: boolean;
  image: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: 'resource' | 'equipment' | 'nft';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  quantity: number;
  icon: string;
}

export interface GameState {
  balance: number;
  pendingBalance: number;
  totalMined: number;
  crystals: number;
  clickMultiplier: number;
  globalMultiplier: number;
  bots: Bot[];
  ownedBots: string[];
  upgrades: Upgrade[];
  nfts: NFT[];
  inventory: InventoryItem[];
  dailyStreak: number;
  lastLoginDate: string | null;
  soundEnabled: boolean;
  prestigeCount: number;
  guildName: string | null;
  guildContribution: number;
}

type GameAction =
  | { type: 'MINE' }
  | { type: 'CLAIM_PENDING' }
  | { type: 'AUTO_MINE'; amount: number }
  | { type: 'BUY_BOT'; botId: string }
  | { type: 'BUY_UPGRADE'; upgradeId: string }
  | { type: 'MINT_NFT'; nftId: string }
  | { type: 'PRESTIGE' }
  | { type: 'CLAIM_DAILY'; reward: number }
  | { type: 'SET_DAILY_STREAK'; streak: number }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'JOIN_GUILD'; name: string }
  | { type: 'ADD_GUILD_CONTRIBUTION'; amount: number }
  | { type: 'ADD_INVENTORY_ITEM'; item: InventoryItem }
  | { type: 'SPEND_COINS'; amount: number }
  | { type: 'SPIN_RESULT'; won: boolean; amount: number }
  | { type: 'LOAD_STATE'; state: GameState };

const initialBots: Bot[] = [
  { id: 'bot-1', name: 'Mini Miner', level: 1, miningRate: 1, cost: 100, icon: '🤖' },
  { id: 'bot-2', name: 'Turbo Bot', level: 2, miningRate: 5, cost: 500, icon: '⚡' },
  { id: 'bot-3', name: 'Quantum Miner', level: 3, miningRate: 25, cost: 2500, icon: '🔮' },
  { id: 'bot-4', name: 'Cyber Sentinel', level: 4, miningRate: 100, cost: 10000, icon: '🛡️' },
  { id: 'bot-5', name: 'Omega Core', level: 5, miningRate: 500, cost: 50000, icon: '💎' },
];

const initialUpgrades: Upgrade[] = [
  { id: 'upgrade-1', name: 'GPU Rig', description: '2x Click Power', multiplier: 2, cost: 250, purchased: false, icon: '🖥️' },
  { id: 'upgrade-2', name: 'Neural Link', description: '3x Click Power', multiplier: 3, cost: 1000, purchased: false, icon: '🧠' },
  { id: 'upgrade-3', name: 'Fusion Core', description: '5x Click Power', multiplier: 5, cost: 5000, purchased: false, icon: '⚛️' },
  { id: 'upgrade-4', name: 'Dark Matter Engine', description: '10x Click Power', multiplier: 10, cost: 25000, purchased: false, icon: '🌌' },
];

const initialNFTs: NFT[] = [
  { id: 'nft-bronze', name: 'Bronze Pioneer', tier: 'bronze', requirement: 10000, minted: false, image: '🥉' },
  { id: 'nft-silver', name: 'Silver Champion', tier: 'silver', requirement: 50000, minted: false, image: '🥈' },
  { id: 'nft-gold', name: 'Gold Legend', tier: 'gold', requirement: 100000, minted: false, image: '🥇' },
];

const initialState: GameState = {
  balance: 0,
  pendingBalance: 0,
  totalMined: 0,
  crystals: 0,
  clickMultiplier: 1,
  globalMultiplier: 1,
  bots: initialBots,
  ownedBots: [],
  upgrades: initialUpgrades,
  nfts: initialNFTs,
  inventory: [],
  dailyStreak: 0,
  lastLoginDate: null,
  soundEnabled: true,
  prestigeCount: 0,
  guildName: null,
  guildContribution: 0,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'MINE': {
      const mineAmount = state.clickMultiplier * state.globalMultiplier;
      return {
        ...state,
        pendingBalance: state.pendingBalance + mineAmount,
        totalMined: state.totalMined + mineAmount,
      };
    }
    case 'CLAIM_PENDING':
      return {
        ...state,
        balance: state.balance + state.pendingBalance,
        pendingBalance: 0,
      };
    case 'AUTO_MINE':
      return {
        ...state,
        pendingBalance: state.pendingBalance + action.amount * state.globalMultiplier,
        totalMined: state.totalMined + action.amount * state.globalMultiplier,
      };
    case 'BUY_BOT': {
      const bot = state.bots.find(b => b.id === action.botId);
      if (!bot || state.balance < bot.cost || state.ownedBots.includes(action.botId)) {
        return state;
      }
      return {
        ...state,
        balance: state.balance - bot.cost,
        ownedBots: [...state.ownedBots, action.botId],
      };
    }
    case 'BUY_UPGRADE': {
      const upgradeIndex = state.upgrades.findIndex(u => u.id === action.upgradeId);
      if (upgradeIndex === -1) return state;
      const upgrade = state.upgrades[upgradeIndex];
      if (state.balance < upgrade.cost || upgrade.purchased) return state;
      
      const newUpgrades = [...state.upgrades];
      newUpgrades[upgradeIndex] = { ...upgrade, purchased: true };
      
      return {
        ...state,
        balance: state.balance - upgrade.cost,
        upgrades: newUpgrades,
        clickMultiplier: state.clickMultiplier * upgrade.multiplier,
      };
    }
    case 'MINT_NFT': {
      const nftIndex = state.nfts.findIndex(n => n.id === action.nftId);
      if (nftIndex === -1) return state;
      const nft = state.nfts[nftIndex];
      if (state.totalMined < nft.requirement || nft.minted) return state;
      
      const newNFTs = [...state.nfts];
      newNFTs[nftIndex] = { ...nft, minted: true };
      
      return {
        ...state,
        nfts: newNFTs,
      };
    }
    case 'PRESTIGE': {
      if (state.totalMined < 100000) return state;
      const crystalsEarned = Math.floor(state.totalMined / 100000);
      return {
        ...initialState,
        crystals: state.crystals + crystalsEarned,
        globalMultiplier: 1 + (state.crystals + crystalsEarned) * 0.1,
        prestigeCount: state.prestigeCount + 1,
        soundEnabled: state.soundEnabled,
        dailyStreak: state.dailyStreak,
        lastLoginDate: state.lastLoginDate,
      };
    }
    case 'CLAIM_DAILY':
      return {
        ...state,
        balance: state.balance + action.reward,
        lastLoginDate: new Date().toDateString(),
      };
    case 'SET_DAILY_STREAK':
      return {
        ...state,
        dailyStreak: action.streak,
      };
    case 'TOGGLE_SOUND':
      return {
        ...state,
        soundEnabled: !state.soundEnabled,
      };
    case 'JOIN_GUILD':
      return {
        ...state,
        guildName: action.name,
        guildContribution: 0,
      };
    case 'ADD_GUILD_CONTRIBUTION':
      return {
        ...state,
        guildContribution: state.guildContribution + action.amount,
      };
    case 'ADD_INVENTORY_ITEM': {
      const existingIndex = state.inventory.findIndex(i => i.id === action.item.id);
      if (existingIndex !== -1) {
        const newInventory = [...state.inventory];
        newInventory[existingIndex] = {
          ...newInventory[existingIndex],
          quantity: newInventory[existingIndex].quantity + action.item.quantity,
        };
        return { ...state, inventory: newInventory };
      }
      return { ...state, inventory: [...state.inventory, action.item] };
    }
    case 'SPEND_COINS':
      if (state.balance < action.amount) return state;
      return { ...state, balance: state.balance - action.amount };
    case 'SPIN_RESULT':
      return {
        ...state,
        balance: action.won ? state.balance + action.amount : state.balance,
      };
    case 'LOAD_STATE':
      return { ...action.state };
    default:
      return state;
  }
}

interface GameContextType {
  state: GameState;
  mine: () => void;
  claimPending: () => void;
  buyBot: (botId: string) => void;
  buyUpgrade: (upgradeId: string) => void;
  mintNFT: (nftId: string) => void;
  prestige: () => void;
  claimDaily: (reward: number) => void;
  setDailyStreak: (streak: number) => void;
  toggleSound: () => void;
  joinGuild: (name: string) => void;
  addGuildContribution: (amount: number) => void;
  addInventoryItem: (item: InventoryItem) => void;
  spendCoins: (amount: number) => boolean;
  spinResult: (won: boolean, amount: number) => void;
  getAutoMineRate: () => number;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Load state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('cryptominer-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'LOAD_STATE', state: { ...initialState, ...parsed } });
      } catch (e) {
        console.error('Failed to load game state:', e);
      }
    }
  }, []);

  // Save state to localStorage on change
  useEffect(() => {
    localStorage.setItem('cryptominer-state', JSON.stringify(state));
  }, [state]);

  // Auto-mine with bots
  useEffect(() => {
    const rate = state.ownedBots.reduce((acc, botId) => {
      const bot = state.bots.find(b => b.id === botId);
      return acc + (bot?.miningRate || 0);
    }, 0);

    if (rate > 0) {
      const interval = setInterval(() => {
        dispatch({ type: 'AUTO_MINE', amount: rate });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [state.ownedBots, state.bots]);

  const mine = useCallback(() => dispatch({ type: 'MINE' }), []);
  const claimPending = useCallback(() => dispatch({ type: 'CLAIM_PENDING' }), []);
  const buyBot = useCallback((botId: string) => dispatch({ type: 'BUY_BOT', botId }), []);
  const buyUpgrade = useCallback((upgradeId: string) => dispatch({ type: 'BUY_UPGRADE', upgradeId }), []);
  const mintNFT = useCallback((nftId: string) => dispatch({ type: 'MINT_NFT', nftId }), []);
  const prestige = useCallback(() => dispatch({ type: 'PRESTIGE' }), []);
  const claimDaily = useCallback((reward: number) => dispatch({ type: 'CLAIM_DAILY', reward }), []);
  const setDailyStreak = useCallback((streak: number) => dispatch({ type: 'SET_DAILY_STREAK', streak }), []);
  const toggleSound = useCallback(() => dispatch({ type: 'TOGGLE_SOUND' }), []);
  const joinGuild = useCallback((name: string) => dispatch({ type: 'JOIN_GUILD', name }), []);
  const addGuildContribution = useCallback((amount: number) => dispatch({ type: 'ADD_GUILD_CONTRIBUTION', amount }), []);
  const addInventoryItem = useCallback((item: InventoryItem) => dispatch({ type: 'ADD_INVENTORY_ITEM', item }), []);
  const spendCoins = useCallback((amount: number) => {
    if (state.balance >= amount) {
      dispatch({ type: 'SPEND_COINS', amount });
      return true;
    }
    return false;
  }, [state.balance]);
  const spinResult = useCallback((won: boolean, amount: number) => dispatch({ type: 'SPIN_RESULT', won, amount }), []);
  
  const getAutoMineRate = useCallback(() => {
    return state.ownedBots.reduce((acc, botId) => {
      const bot = state.bots.find(b => b.id === botId);
      return acc + (bot?.miningRate || 0);
    }, 0) * state.globalMultiplier;
  }, [state.ownedBots, state.bots, state.globalMultiplier]);

  return (
    <GameContext.Provider value={{
      state,
      mine,
      claimPending,
      buyBot,
      buyUpgrade,
      mintNFT,
      prestige,
      claimDaily,
      setDailyStreak,
      toggleSound,
      joinGuild,
      addGuildContribution,
      addInventoryItem,
      spendCoins,
      spinResult,
      getAutoMineRate,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
