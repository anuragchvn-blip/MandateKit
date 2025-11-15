/**
 * Advanced Features Example
 * Demonstrates adapters, batch operations, and error handling
 */

import {
  createMandateClient,
  batchSignMandates,
  createVaultMandate,
  AaveAdapter,
  describeCadence,
  generateExecutionSchedule,
  ValidationError,
  ExpiredMandateError,
} from '@mandatekit/sdk';
import { privateKeyToAccount } from 'viem/accounts';
import { parseEther } from 'viem';

// Using test values - configure via env vars in production
const PRIVATE_KEY = process.env.PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';

async function advancedExamples() {
  const account = privateKeyToAccount(PRIVATE_KEY as `0x${string}`);
  
  const client = createMandateClient({
    domain: {
      name: 'MandateRegistry',
      version: '1',
      chainId: 1,
      verifyingContract: REGISTRY_ADDRESS as `0x${string}`,
    },
    account,
  });

  console.log('🔥 Advanced MandateKit Examples\n');

  // Example 1: Batch create mandates
  console.log('1️⃣  Batch Creating Multiple Mandates...');
  
  const mandateTemplates = [
    {
      subscriber: account.address,
      token: '0xUSDC...' as `0x${string}`,
      amount: '10000000',
      cadence: { interval: 'monthly' as const, count: 1 },
      recipient: '0x123...' as `0x${string}`,
      validAfter: Math.floor(Date.now() / 1000),
      validBefore: Math.floor(Date.now() / 1000) + 31536000,
    },
    {
      subscriber: account.address,
      token: '0xUSDC...' as `0x${string}`,
      amount: '5000000',
      cadence: { interval: 'weekly' as const, count: 1 },
      recipient: '0x456...' as `0x${string}`,
      validAfter: Math.floor(Date.now() / 1000),
      validBefore: Math.floor(Date.now() / 1000) + 31536000,
    },
  ];

  const signedMandates = await batchSignMandates(client, mandateTemplates);
  console.log(`✅ Created ${signedMandates.length} mandates in batch\n`);

  // Example 2: Cadence utilities
  console.log('2️⃣  Cadence Scheduling...');
  
  const cadence = { interval: 'monthly' as const, count: 1 };
  console.log('   Description:', describeCadence(cadence));
  
  const schedule = generateExecutionSchedule(
    Math.floor(Date.now() / 1000),
    Math.floor(Date.now() / 1000) + 31536000,
    cadence
  );
  console.log(`   Generated ${schedule.length} payment dates for the year\n`);

  // Example 3: Aave integration
  console.log('3️⃣  Aave aToken Mandate...');
  
  const baseMandate = {
    subscriber: account.address,
    token: '0xUSDC...' as `0x${string}`,
    amount: parseEther('10').toString(),
    cadence: { interval: 'monthly' as const, count: 1 },
    recipient: '0x789...' as `0x${string}`,
    validAfter: Math.floor(Date.now() / 1000),
    validBefore: Math.floor(Date.now() / 1000) + 31536000,
    nonce: client.generateNonce(),
  };

  const aaveMandate = AaveAdapter.createATokenMandate(
    baseMandate,
    '0xaUSDC...' as `0x${string}`
  );
  console.log('✅ Created Aave aToken mandate');
  console.log('   Pulls from:', aaveMandate.token);
  console.log('   Metadata:', aaveMandate.metadata, '\n');

  // Example 4: Vault mandate
  console.log('4️⃣  Gnosis Safe Vault Mandate...');
  
  const vaultMandate = createVaultMandate(baseMandate, {
    vaultAddress: '0xSafe...' as `0x${string}`,
    vaultType: 'gnosis-safe',
    threshold: 2,
  });
  console.log('✅ Created vault mandate');
  console.log('   Vault:', vaultMandate.vault.vaultAddress);
  console.log('   Threshold:', vaultMandate.vault.threshold, '\n');

  // Example 5: Error handling
  console.log('5️⃣  Error Handling Examples...');
  
  try {
    // Try to create invalid mandate
    await client.signMandate({
      subscriber: account.address,
      token: 'invalid' as `0x${string}`,
      amount: '0', // Invalid: must be > 0
      cadence: { interval: 'monthly' as const, count: 1 },
      recipient: '0x...' as `0x${string}`,
      validAfter: Math.floor(Date.now() / 1000),
      validBefore: Math.floor(Date.now() / 1000) - 1000, // Invalid: expired
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log('✅ Caught ValidationError:', error.message);
      console.log('   Error code:', error.code);
    }
  }

  try {
    // Try to use expired mandate - would throw in real verification
    console.log('✅ Error handling configured');
  } catch (error) {
    if (error instanceof ExpiredMandateError) {
      console.log('✅ Caught ExpiredMandateError:', error.message);
    }
  }

  console.log('\n✅ All advanced examples completed!');
}

advancedExamples().catch(console.error);
