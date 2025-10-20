import { useState, useEffect, useCallback } from 'react';
import { PublicKey, Transaction, Connection } from '@solana/web3.js';

interface SolanaWallet {
  publicKey: PublicKey | null;
  isConnected: boolean;
  signTransaction: ((transaction: Transaction) => Promise<Transaction>) | null;
  signAllTransactions: ((transactions: Transaction[]) => Promise<Transaction[]>) | null;
  disconnect: (() => Promise<void>) | null;
}

interface PhantomProvider {
  isPhantom?: boolean;
  publicKey?: PublicKey;
  isConnected?: boolean;
  connect: () => Promise<{ publicKey: PublicKey }>;
  disconnect: () => Promise<void>;
  signTransaction: (transaction: Transaction) => Promise<Transaction>;
  signAllTransactions: (transactions: Transaction[]) => Promise<Transaction[]>;
  on: (event: string, callback: (args: any) => void) => void;
  removeListener: (event: string, callback: (args: any) => void) => void;
}

declare global {
  interface Window {
    solana?: PhantomProvider;
    phantom?: {
      solana?: PhantomProvider;
    };
    solflare?: PhantomProvider;
    backpack?: PhantomProvider;
  }
}

export type WalletType = 'phantom' | 'solflare' | 'backpack' | null;

export function useSolanaWallet() {
  const [wallet, setWallet] = useState<SolanaWallet>({
    publicKey: null,
    isConnected: false,
    signTransaction: null,
    signAllTransactions: null,
    disconnect: null,
  });
  const [walletType, setWalletType] = useState<WalletType>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getProvider = useCallback((type: WalletType): PhantomProvider | null => {
    if (typeof window === 'undefined') return null;

    switch (type) {
      case 'phantom':
        return window.phantom?.solana || window.solana || null;
      case 'solflare':
        return window.solflare || null;
      case 'backpack':
        return window.backpack || null;
      default:
        return null;
    }
  }, []);

  const connect = useCallback(async (type: WalletType = 'phantom') => {
    setConnecting(true);
    setError(null);

    try {
      const provider = getProvider(type);
      
      if (!provider) {
        throw new Error(`${type} wallet not found. Please install the ${type} wallet extension.`);
      }

      const response = await provider.connect();
      
      setWallet({
        publicKey: response.publicKey,
        isConnected: true,
        signTransaction: provider.signTransaction.bind(provider),
        signAllTransactions: provider.signAllTransactions.bind(provider),
        disconnect: provider.disconnect.bind(provider),
      });
      setWalletType(type);
      
      if (type) {
        localStorage.setItem('solana-wallet-type', type);
        localStorage.setItem('solana-wallet-connected', 'true');
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(errorMessage);
      console.error('Wallet connection error:', err);
    } finally {
      setConnecting(false);
    }
  }, [getProvider]);

  const disconnect = useCallback(async () => {
    try {
      if (wallet.disconnect) {
        await wallet.disconnect();
      }
      
      setWallet({
        publicKey: null,
        isConnected: false,
        signTransaction: null,
        signAllTransactions: null,
        disconnect: null,
      });
      setWalletType(null);
      
      localStorage.removeItem('solana-wallet-type');
      localStorage.removeItem('solana-wallet-connected');
    } catch (err) {
      console.error('Error disconnecting wallet:', err);
    }
  }, [wallet.disconnect]);

  useEffect(() => {
    const savedWalletType = localStorage.getItem('solana-wallet-type') as WalletType;
    const wasConnected = localStorage.getItem('solana-wallet-connected') === 'true';

    if (savedWalletType && wasConnected) {
      const provider = getProvider(savedWalletType);
      
      if (provider?.isConnected && provider.publicKey) {
        setWallet({
          publicKey: provider.publicKey,
          isConnected: true,
          signTransaction: provider.signTransaction.bind(provider),
          signAllTransactions: provider.signAllTransactions.bind(provider),
          disconnect: provider.disconnect.bind(provider),
        });
        setWalletType(savedWalletType);
      }
    }
  }, [getProvider]);

  useEffect(() => {
    if (!walletType) return;

    const provider = getProvider(walletType);
    if (!provider) return;

    const handleAccountChanged = (publicKey: PublicKey | null) => {
      if (publicKey) {
        setWallet(prev => ({
          ...prev,
          publicKey,
        }));
      } else {
        disconnect();
      }
    };

    const handleDisconnect = () => {
      disconnect();
    };

    provider.on('accountChanged', handleAccountChanged);
    provider.on('disconnect', handleDisconnect);

    return () => {
      provider.removeListener('accountChanged', handleAccountChanged);
      provider.removeListener('disconnect', handleDisconnect);
    };
  }, [walletType, getProvider, disconnect]);

  const getInstalledWallets = useCallback((): WalletType[] => {
    if (typeof window === 'undefined') return [];
    
    const wallets: WalletType[] = [];
    
    if (window.phantom?.solana || window.solana?.isPhantom) {
      wallets.push('phantom');
    }
    if (window.solflare) {
      wallets.push('solflare');
    }
    if (window.backpack) {
      wallets.push('backpack');
    }
    
    return wallets;
  }, []);

  return {
    wallet,
    walletType,
    connecting,
    error,
    connect,
    disconnect,
    getInstalledWallets,
  };
}
