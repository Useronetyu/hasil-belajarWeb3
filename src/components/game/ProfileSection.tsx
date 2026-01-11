import { motion } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { User, Volume2, VolumeX, Gem, Trophy, Wallet, Package, Send, FlaskConical, Sparkles, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function ProfileSection() {
  const { state, toggleSound, mintNFT, prestige } = useGame();
  const [transferAddress, setTransferAddress] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);

  const handleTransfer = async () => {
    if (!transferAddress || !transferAmount) return;
    setIsTransferring(true);
    toast.loading('Broadcasting to Blockchain...');
    await new Promise(r => setTimeout(r, 2000));
    toast.dismiss();
    toast.success(`Successfully sent ${transferAmount} coins to ${transferAddress.slice(0, 10)}...`);
    setTransferAddress('');
    setTransferAmount('');
    setIsTransferring(false);
  };

  const handlePrestige = () => {
    if (state.totalMined >= 100000) {
      prestige();
      toast.success(`Prestige complete! Earned Purple Crystals!`);
    }
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <motion.div className="glass rounded-2xl p-6 border border-primary/20" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-cyber flex items-center justify-center glow-purple">
            <User className="w-8 h-8 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold text-foreground">Anonymous Miner</h2>
            <p className="text-muted-foreground text-sm">Connect wallet to personalize</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20">
            <Gem className="w-4 h-4 text-primary" />
            <span className="font-display text-primary font-bold">{state.crystals}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="p-4 bg-secondary/30 rounded-xl text-center">
            <Trophy className="w-6 h-6 mx-auto text-gold mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{state.prestigeCount}</p>
            <p className="text-xs text-muted-foreground">Prestiges</p>
          </div>
          <div className="p-4 bg-secondary/30 rounded-xl text-center">
            <Wallet className="w-6 h-6 mx-auto text-emerald mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{state.balance.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Balance</p>
          </div>
        </div>
      </motion.div>

      <motion.div className="glass rounded-2xl p-6 border border-primary/20" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2 mb-4">
          <FlaskConical className="w-5 h-5 text-primary" /> Laboratory
        </h3>
        <p className="text-muted-foreground text-sm mb-4">Reset progress for Purple Crystals (+10% global bonus each).</p>
        <Button onClick={handlePrestige} disabled={state.totalMined < 100000} className="w-full bg-gradient-purple hover:opacity-90 font-display">
          <RotateCcw className="w-4 h-4 mr-2" />
          {state.totalMined >= 100000 ? 'Prestige Now' : `Need ${(100000 - state.totalMined).toLocaleString()} more`}
        </Button>
      </motion.div>

      <motion.div className="glass rounded-2xl p-6 border border-border" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-gold" /> NFT Hall of Fame
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {state.nfts.map(nft => {
            const canMint = state.totalMined >= nft.requirement && !nft.minted;
            return (
              <div key={nft.id} className={cn("p-4 rounded-xl text-center border-2", nft.minted ? "bg-gold/10 border-gold" : "bg-secondary/30 border-muted")}>
                <div className="text-4xl mb-2">{nft.image}</div>
                <p className="font-display text-xs font-bold">{nft.name}</p>
                {!nft.minted && <Button size="sm" onClick={() => canMint && mintNFT(nft.id)} disabled={!canMint} className="mt-2 text-xs w-full" variant={canMint ? "default" : "secondary"}>{canMint ? 'Mint' : 'Locked'}</Button>}
              </div>
            );
          })}
        </div>
      </motion.div>

      <motion.div className="glass rounded-2xl p-6 border border-border" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2 mb-4"><Send className="w-5 h-5 text-emerald" /> Transfer Coins</h3>
        <div className="space-y-4">
          <Input placeholder="Recipient Address (0x...)" value={transferAddress} onChange={e => setTransferAddress(e.target.value)} className="bg-secondary/50 border-border font-mono text-sm" />
          <Input type="number" placeholder="Amount" value={transferAmount} onChange={e => setTransferAmount(e.target.value)} className="bg-secondary/50 border-border" />
          <Button onClick={handleTransfer} disabled={!transferAddress || !transferAmount || isTransferring} className="w-full bg-gradient-emerald hover:opacity-90 font-display"><Send className="w-4 h-4 mr-2" />{isTransferring ? 'Broadcasting...' : 'Send'}</Button>
        </div>
      </motion.div>

      <motion.div className="glass rounded-2xl p-6 border border-border" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h3 className="font-display text-lg font-bold text-foreground mb-4">Settings</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">{state.soundEnabled ? <Volume2 className="w-5 h-5 text-primary" /> : <VolumeX className="w-5 h-5 text-muted-foreground" />}<span className="text-foreground">Sound Effects</span></div>
          <Switch checked={state.soundEnabled} onCheckedChange={toggleSound} />
        </div>
      </motion.div>
    </div>
  );
}
