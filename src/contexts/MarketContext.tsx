import React, { createContext, useContext, useState, useEffect } from 'react';

export interface MarketListing {
  id: string;
  itemName: string;
  itemType: 'resource' | 'equipment' | 'nft';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  price: number;
  sellerAddress: string;
  icon: string;
}

interface MarketContextType {
  listings: MarketListing[];
  addListing: (listing: Omit<MarketListing, 'id'>) => void;
  removeListing: (id: string) => void;
  buyItem: (id: string) => MarketListing | null;
}

const initialListings: MarketListing[] = [
  { id: 'listing-1', itemName: 'Quantum Core', itemType: 'resource', rarity: 'rare', price: 1500, sellerAddress: '0x1234...5678', icon: '⚡' },
  { id: 'listing-2', itemName: 'Cyber Shield', itemType: 'equipment', rarity: 'epic', price: 5000, sellerAddress: '0xABCD...EF01', icon: '🛡️' },
  { id: 'listing-3', itemName: 'Dark Matter Shard', itemType: 'resource', rarity: 'legendary', price: 15000, sellerAddress: '0x9876...4321', icon: '💎' },
  { id: 'listing-4', itemName: 'Neural Enhancer', itemType: 'equipment', rarity: 'rare', price: 2500, sellerAddress: '0xFEDC...BA98', icon: '🧠' },
  { id: 'listing-5', itemName: 'Fusion Battery', itemType: 'resource', rarity: 'common', price: 500, sellerAddress: '0x5555...1111', icon: '🔋' },
  { id: 'listing-6', itemName: 'Legendary Pickaxe NFT', itemType: 'nft', rarity: 'legendary', price: 25000, sellerAddress: '0x7777...3333', icon: '⛏️' },
];

const MarketContext = createContext<MarketContextType | null>(null);

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<MarketListing[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('cryptominer-market');
    if (saved) {
      try {
        setListings(JSON.parse(saved));
      } catch {
        setListings(initialListings);
      }
    } else {
      setListings(initialListings);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cryptominer-market', JSON.stringify(listings));
  }, [listings]);

  const addListing = (listing: Omit<MarketListing, 'id'>) => {
    const newListing = { ...listing, id: `listing-${Date.now()}` };
    setListings(prev => [...prev, newListing]);
  };

  const removeListing = (id: string) => {
    setListings(prev => prev.filter(l => l.id !== id));
  };

  const buyItem = (id: string): MarketListing | null => {
    const item = listings.find(l => l.id === id);
    if (item) {
      removeListing(id);
      return item;
    }
    return null;
  };

  return (
    <MarketContext.Provider value={{ listings, addListing, removeListing, buyItem }}>
      {children}
    </MarketContext.Provider>
  );
}

export function useMarket() {
  const context = useContext(MarketContext);
  if (!context) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
}
