import { http, createConfig } from 'wagmi';
import { mainnet, sepolia, polygon, arbitrum, optimism } from 'wagmi/chains';

// Scaffold for future smart contract integration
export const wagmiConfig = createConfig({
  chains: [mainnet, sepolia, polygon, arbitrum, optimism],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
    [polygon.id]: http(),
    [arbitrum.id]: http(),
    [optimism.id]: http(),
  },
});

// Future contract addresses placeholder
export const contracts = {
  mainnet: {
    miningToken: '0x0000000000000000000000000000000000000000',
    nftCollection: '0x0000000000000000000000000000000000000000',
    marketplace: '0x0000000000000000000000000000000000000000',
  },
  sepolia: {
    miningToken: '0x0000000000000000000000000000000000000000',
    nftCollection: '0x0000000000000000000000000000000000000000',
    marketplace: '0x0000000000000000000000000000000000000000',
  },
};
