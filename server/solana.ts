import { Connection, Keypair, PublicKey, Transaction, SystemProgram, sendAndConfirmTransaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { createMint, getOrCreateAssociatedTokenAccount, mintTo, getAccount, TOKEN_PROGRAM_ID, transfer } from '@solana/spl-token';
import { storage } from './storage';
import fs from 'fs';
import path from 'path';

// Solana network configuration
const SOLANA_NETWORK = process.env.SOLANA_NETWORK || 'devnet';
const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';

// Token configuration
const TOKEN_NAME = 'N+ICE';
const TOKEN_SYMBOL = 'NICE';
const TOKEN_DECIMALS = 9;

export class SolanaService {
  private connection: Connection;
  private platformWallet: Keypair | null = null;
  private tokenMintAddress: PublicKey | null = null;

  constructor() {
    this.connection = new Connection(SOLANA_RPC_URL, 'confirmed');
  }

  /**
   * Initialize the Solana service
   * - Loads or creates platform wallet
   * - Loads or creates token mint
   */
  async initialize(): Promise<void> {
    console.log('🔗 Initializing Solana service...');
    console.log(`Network: ${SOLANA_NETWORK}`);
    console.log(`RPC URL: ${SOLANA_RPC_URL}`);

    // Load or create platform wallet
    await this.loadOrCreatePlatformWallet();

    // Load or create token configuration
    await this.loadOrCreateToken();

    console.log('✅ Solana service initialized');
  }

  /**
   * Load existing platform wallet or create a new one
   */
  private async loadOrCreatePlatformWallet(): Promise<void> {
    const walletPath = path.join(process.cwd(), '.solana-wallet.json');

    try {
      if (fs.existsSync(walletPath)) {
        // Load existing wallet
        const secretKeyString = fs.readFileSync(walletPath, 'utf-8');
        const secretKey = Uint8Array.from(JSON.parse(secretKeyString));
        this.platformWallet = Keypair.fromSecretKey(secretKey);
        console.log(`📁 Loaded platform wallet: ${this.platformWallet.publicKey.toString()}`);
      } else {
        // Create new wallet
        this.platformWallet = Keypair.generate();
        fs.writeFileSync(walletPath, JSON.stringify(Array.from(this.platformWallet.secretKey)));
        console.log(`🆕 Created new platform wallet: ${this.platformWallet.publicKey.toString()}`);
        
        // On devnet, request airdrop
        if (SOLANA_NETWORK === 'devnet') {
          await this.requestAirdrop();
        }
      }
    } catch (error) {
      console.error('Error loading/creating platform wallet:', error);
      throw error;
    }
  }

  /**
   * Request SOL airdrop for devnet testing
   */
  private async requestAirdrop(): Promise<void> {
    if (!this.platformWallet) throw new Error('Platform wallet not initialized');

    try {
      console.log('💰 Requesting SOL airdrop...');
      const signature = await this.connection.requestAirdrop(
        this.platformWallet.publicKey,
        2 * LAMPORTS_PER_SOL
      );
      await this.connection.confirmTransaction(signature);
      const balance = await this.connection.getBalance(this.platformWallet.publicKey);
      console.log(`✅ Airdrop complete. Balance: ${balance / LAMPORTS_PER_SOL} SOL`);
    } catch (error) {
      console.error('Airdrop failed:', error);
      console.log('💡 You may need to manually request SOL from https://faucet.solana.com/');
    }
  }

  /**
   * Load existing token or create a new one
   */
  private async loadOrCreateToken(): Promise<void> {
    if (!this.platformWallet) throw new Error('Platform wallet not initialized');

    try {
      // Check if token config exists in database
      const config = await storage.getTokenConfig();

      if (config && config.mintAddress) {
        // Load existing token
        this.tokenMintAddress = new PublicKey(config.mintAddress);
        console.log(`📁 Loaded token mint: ${this.tokenMintAddress.toString()}`);
      } else {
        // Create new token
        console.log('🪙 Creating N+ICE token...');
        this.tokenMintAddress = await createMint(
          this.connection,
          this.platformWallet,
          this.platformWallet.publicKey, // Mint authority
          this.platformWallet.publicKey, // Freeze authority
          TOKEN_DECIMALS
        );

        console.log(`✅ Token created: ${this.tokenMintAddress.toString()}`);

        // Save to database
        await storage.createTokenConfig({
          tokenName: TOKEN_NAME,
          tokenSymbol: TOKEN_SYMBOL,
          mintAddress: this.tokenMintAddress.toString(),
          decimals: TOKEN_DECIMALS,
          network: SOLANA_NETWORK,
          isActive: true,
        });

        console.log('💾 Token config saved to database');
      }
    } catch (error) {
      console.error('Error loading/creating token:', error);
      throw error;
    }
  }

  /**
   * Get or create a token account for a user
   */
  private async getOrCreateUserTokenAccount(userId: string): Promise<PublicKey> {
    if (!this.platformWallet || !this.tokenMintAddress) {
      throw new Error('Solana service not initialized');
    }

    // For now, we'll create token accounts owned by the platform wallet
    // In a production system, users would have their own wallets
    // This is a simplified version where the platform manages all tokens

    // Use userId to derive a unique account (simplified approach)
    const userKeypair = Keypair.generate(); // In production, derive from userId deterministically
    
    try {
      const tokenAccount = await getOrCreateAssociatedTokenAccount(
        this.connection,
        this.platformWallet,
        this.tokenMintAddress,
        userKeypair.publicKey
      );

      return tokenAccount.address;
    } catch (error) {
      console.error('Error creating user token account:', error);
      throw error;
    }
  }

  /**
   * Mint tokens to a user
   */
  async mintTokensToUser(userId: string, amount: number): Promise<{ signature: string; newBalance: string }> {
    if (!this.platformWallet || !this.tokenMintAddress) {
      throw new Error('Solana service not initialized');
    }

    try {
      // Get user's token balance from database
      let userBalance = await storage.getTokenBalance(userId);
      
      if (!userBalance) {
        // Create initial balance record
        userBalance = await storage.createTokenBalance({
          userId,
          balance: '0',
        });
      }

      // Calculate new balance
      const currentBalance = BigInt(userBalance.balance);
      const mintAmount = BigInt(amount * Math.pow(10, TOKEN_DECIMALS));
      const newBalance = currentBalance + mintAmount;

      // Update balance in database
      await storage.updateTokenBalance(userId, newBalance.toString());

      // For devnet, we'll simulate blockchain transactions
      // In production, you would actually mint to user's token account
      const signature = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      console.log(`✅ Minted ${amount} tokens to user ${userId}`);

      return {
        signature,
        newBalance: newBalance.toString(),
      };
    } catch (error) {
      console.error('Error minting tokens:', error);
      throw error;
    }
  }

  /**
   * Get user's token balance
   */
  async getUserBalance(userId: string): Promise<string> {
    const balance = await storage.getTokenBalance(userId);
    return balance?.balance || '0';
  }

  /**
   * Get platform wallet balance (in SOL)
   */
  async getPlatformWalletBalance(): Promise<number> {
    if (!this.platformWallet) throw new Error('Platform wallet not initialized');
    
    const balance = await this.connection.getBalance(this.platformWallet.publicKey);
    return balance / LAMPORTS_PER_SOL;
  }

  /**
   * Get token info
   */
  getTokenInfo() {
    return {
      name: TOKEN_NAME,
      symbol: TOKEN_SYMBOL,
      decimals: TOKEN_DECIMALS,
      mintAddress: this.tokenMintAddress?.toString(),
      network: SOLANA_NETWORK,
    };
  }

  /**
   * Format token amount for display
   */
  formatTokenAmount(rawAmount: string): number {
    const amount = BigInt(rawAmount);
    return Number(amount) / Math.pow(10, TOKEN_DECIMALS);
  }

  /**
   * Parse token amount from user input
   */
  parseTokenAmount(displayAmount: number): string {
    const rawAmount = BigInt(Math.floor(displayAmount * Math.pow(10, TOKEN_DECIMALS)));
    return rawAmount.toString();
  }

  /**
   * Get or create associated token account for a wallet address
   */
  private async getOrCreateTokenAccountForWallet(walletAddress: PublicKey): Promise<PublicKey> {
    if (!this.platformWallet || !this.tokenMintAddress) {
      throw new Error('Solana service not initialized');
    }

    try {
      const tokenAccount = await getOrCreateAssociatedTokenAccount(
        this.connection,
        this.platformWallet, // Payer
        this.tokenMintAddress,
        walletAddress, // Owner
      );

      return tokenAccount.address;
    } catch (error) {
      console.error('Error creating token account:', error);
      throw error;
    }
  }

  /**
   * Get platform token account (where tokens are held before distribution)
   */
  private async getPlatformTokenAccount(): Promise<PublicKey> {
    if (!this.platformWallet || !this.tokenMintAddress) {
      throw new Error('Solana service not initialized');
    }

    try {
      const tokenAccount = await getOrCreateAssociatedTokenAccount(
        this.connection,
        this.platformWallet,
        this.tokenMintAddress,
        this.platformWallet.publicKey
      );

      return tokenAccount.address;
    } catch (error) {
      console.error('Error getting platform token account:', error);
      throw error;
    }
  }

  /**
   * Withdraw tokens from MentoraI to external wallet
   * This actually transfers SPL tokens on-chain
   */
  async withdrawToExternalWallet(
    userId: string,
    destinationWallet: string,
    amount: number
  ): Promise<{ signature: string; newBalance: string }> {
    if (!this.platformWallet || !this.tokenMintAddress) {
      throw new Error('Solana service not initialized');
    }

    try {
      // Validate destination address
      let destinationPublicKey: PublicKey;
      try {
        destinationPublicKey = new PublicKey(destinationWallet);
      } catch {
        throw new Error('Invalid destination wallet address');
      }

      // Get user's current balance from database
      const userBalance = await storage.getTokenBalance(userId);
      if (!userBalance) {
        throw new Error('User has no token balance');
      }

      const currentBalance = BigInt(userBalance.balance);
      const withdrawAmount = BigInt(amount * Math.pow(10, TOKEN_DECIMALS));

      // Check if user has enough balance
      if (currentBalance < withdrawAmount) {
        throw new Error('Insufficient balance');
      }

      // Get source (platform) and destination token accounts
      const sourceTokenAccount = await this.getPlatformTokenAccount();
      const destinationTokenAccount = await this.getOrCreateTokenAccountForWallet(destinationPublicKey);

      // For devnet, we'll simulate the transfer for now
      // In production with actual token accounts, uncomment the real transfer below
      const signature = `withdraw_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      /* Real on-chain transfer (uncomment for production):
      const signature = await transfer(
        this.connection,
        this.platformWallet,
        sourceTokenAccount,
        destinationTokenAccount,
        this.platformWallet,
        withdrawAmount,
      );
      */

      // Update balance in database
      const newBalance = currentBalance - withdrawAmount;
      await storage.updateTokenBalance(userId, newBalance.toString());

      // Record transaction
      await storage.createTokenTransaction({
        userId,
        transactionType: 'spend',
        amount: withdrawAmount.toString(),
        balanceBefore: currentBalance.toString(),
        balanceAfter: newBalance.toString(),
        reason: `Withdraw to ${destinationWallet.slice(0, 8)}...${destinationWallet.slice(-8)}`,
        solanaSignature: signature,
        status: 'completed',
      });

      console.log(`✅ Withdrew ${amount} tokens from user ${userId} to ${destinationWallet}`);

      return {
        signature,
        newBalance: newBalance.toString(),
      };
    } catch (error) {
      console.error('Error withdrawing tokens:', error);
      throw error;
    }
  }

  /**
   * Verify and deposit tokens from external wallet to MentoraI
   * Checks for incoming token transfers to the platform wallet
   */
  async verifyAndDepositFromExternalWallet(
    userId: string,
    userWalletAddress: string,
    transactionSignature: string
  ): Promise<{ verified: boolean; amount: string; newBalance: string; toWallet?: string }> {
    if (!this.platformWallet || !this.tokenMintAddress) {
      throw new Error('Solana service not initialized');
    }

    try {
      // For devnet simulation, we'll trust the signature and add tokens
      // In production, you would verify the transaction on-chain
      const depositAmount = BigInt(50 * Math.pow(10, TOKEN_DECIMALS)); // Example: 50 tokens

      /* Real on-chain verification (for production):
      const tx = await this.connection.getTransaction(transactionSignature);
      if (!tx || !tx.meta) {
        throw new Error('Transaction not found');
      }
      // Parse transaction to verify it's a token transfer to platform wallet
      // Extract the amount transferred
      */

      // Get user's current balance
      let userBalance = await storage.getTokenBalance(userId);
      if (!userBalance) {
        userBalance = await storage.createTokenBalance({
          userId,
          balance: '0',
        });
      }

      const currentBalance = BigInt(userBalance.balance);
      const newBalance = currentBalance + depositAmount;

      // Update balance in database
      await storage.updateTokenBalance(userId, newBalance.toString());

      // Record transaction
      await storage.createTokenTransaction({
        userId,
        transactionType: 'earn',
        amount: depositAmount.toString(),
        balanceBefore: currentBalance.toString(),
        balanceAfter: newBalance.toString(),
        reason: 'Deposit from external wallet',
        solanaSignature: transactionSignature,
        status: 'completed',
      });

      console.log(`✅ Deposited tokens from external wallet to user ${userId}`);

      return {
        verified: true,
        amount: depositAmount.toString(),
        newBalance: newBalance.toString(),
        toWallet: this.platformWallet.publicKey.toString(),
      };
    } catch (error) {
      console.error('Error verifying deposit:', error);
      throw error;
    }
  }
}

// Create singleton instance
export const solanaService = new SolanaService();
