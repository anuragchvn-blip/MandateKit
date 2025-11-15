/**
 * Relayer Service Example
 * Demonstrates how to run an automated relayer for mandate execution
 */

import { createRelayerClient, createScheduler } from '@mandatekit/sdk/relayer';
import { createPublicClient, createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

// Using test values - configure via env vars in production
const PRIVATE_KEY = process.env.RELAYER_PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const RPC_URL = process.env.RPC_URL || 'http://127.0.0.1:8545';
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';

async function startRelayerService() {
  console.log('🚀 Starting MandateKit Relayer Service...');

  // Create blockchain clients
  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http(RPC_URL),
  });

  const account = privateKeyToAccount(PRIVATE_KEY as `0x${string}`);
  const walletClient = createWalletClient({
    account,
    chain: mainnet,
    transport: http(RPC_URL),
  });

  console.log('✅ Connected to network');
  console.log('   Relayer address:', account.address);
  console.log('   Chain:', mainnet.name);

  // Initialize relayer
  const relayer = createRelayerClient(
    {
      rpcUrl: RPC_URL,
      chainId: mainnet.id,
      registryAddress: REGISTRY_ADDRESS as `0x${string}`,
      account: account.address,
      gasPriceStrategy: 'standard',
      webhookUrl: process.env.WEBHOOK_URL,
    },
    publicClient,
    walletClient,
    {
      name: 'MandateRegistry',
      version: '1',
      chainId: mainnet.id,
      verifyingContract: REGISTRY_ADDRESS as `0x${string}`,
    }
  );

  console.log('✅ Relayer initialized');

  // Start automated scheduler
  console.log('⏰ Starting scheduler (checks every 60 seconds)...');
  
  const stopScheduler = createScheduler(relayer, 60);

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down relayer...');
    stopScheduler();
    process.exit(0);
  });

  // Keep process alive
  console.log('✅ Relayer service is running. Press Ctrl+C to stop.');
  
  // Monitor pending mandates
  setInterval(async () => {
    const pending = await relayer.getPendingMandates();
    if (pending.length > 0) {
      console.log(`📋 Pending mandates: ${pending.length}`);
    }
  }, 30000); // Check every 30 seconds
}

// Start the service
startRelayerService().catch((error) => {
  console.error('❌ Relayer service error:', error);
  process.exit(1);
});
