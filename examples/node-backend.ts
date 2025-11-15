/**
 * Node.js Backend Example
 * Demonstrates how to create and manage mandates from a Node.js environment
 */

import { createMandateClient } from '@mandatekit/sdk/client';
import { privateKeyToAccount } from 'viem/accounts';

// Setup - Using test private key (DO NOT use this in production!)
const PRIVATE_KEY = process.env.PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';
const USDC_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

async function main() {
  // Create account from private key
  const account = privateKeyToAccount(PRIVATE_KEY as `0x${string}`);
  
  console.log('🔑 Account address:', account.address);

  // Initialize MandateKit client
  const client = createMandateClient({
    domain: {
      name: 'MandateRegistry',
      version: '1',
      chainId: 1,
      verifyingContract: REGISTRY_ADDRESS as `0x${string}`,
    },
    account,
  });

  console.log('✅ MandateKit client initialized');

  // Example 1: Create a monthly subscription mandate
  console.log('\n📝 Creating monthly subscription mandate...');
  
  const monthlyMandate = await client.signMandate({
    subscriber: account.address,
    token: USDC_ADDRESS as `0x${string}`,
    amount: '10000000', // 10 USDC (6 decimals)
    cadence: {
      interval: 'monthly',
      count: 1,
    },
    recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e' as `0x${string}`,
    validAfter: Math.floor(Date.now() / 1000),
    validBefore: Math.floor(Date.now() / 1000) + 31536000, // 1 year
    metadata: 'Netflix Premium Subscription',
  });

  console.log('✅ Monthly mandate created:');
  console.log('   Mandate ID:', client.getMandateId(monthlyMandate));
  console.log('   Amount:', monthlyMandate.amount, 'USDC');
  console.log('   Cadence: Every month');
  console.log('   Signature:', monthlyMandate.signature.slice(0, 20) + '...');

  // Example 2: Create a weekly subscription
  console.log('\n📝 Creating weekly subscription mandate...');
  
  const weeklyMandate = await client.signMandate({
    subscriber: account.address,
    token: USDC_ADDRESS as `0x${string}`,
    amount: '5000000', // 5 USDC
    cadence: {
      interval: 'weekly',
      count: 1,
    },
    recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e' as `0x${string}`,
    validAfter: Math.floor(Date.now() / 1000),
    validBefore: Math.floor(Date.now() / 1000) + 7776000, // 90 days
    maxPayments: 12, // Limit to 12 payments
    metadata: 'Weekly Gym Membership',
  });

  console.log('✅ Weekly mandate created:');
  console.log('   Max payments:', weeklyMandate.maxPayments);
  console.log('   Expires in: 90 days');

  // Example 3: Verify a mandate
  console.log('\n🔍 Verifying mandate...');
  
  const verification = await client.verifyMandate(monthlyMandate);
  
  console.log('✅ Verification result:');
  console.log('   Is valid:', verification.isValid);
  console.log('   Is active:', verification.isActive);
  console.log('   Recovered signer:', verification.recoveredSigner);
  
  if (verification.errors.length > 0) {
    console.log('   Errors:', verification.errors);
  }

  // Example 4: Prepare typed data for external signing
  console.log('\n📋 Preparing typed data for external signer...');
  
  const typedData = client.prepareTypedData(monthlyMandate);
  console.log('✅ Typed data prepared:');
  console.log('   Domain:', typedData.domain.name);
  console.log('   Primary type:', typedData.primaryType);

  // Example 5: Generate fresh nonce
  console.log('\n🔢 Generating fresh nonce...');
  const nonce = client.generateNonce();
  console.log('✅ Generated nonce:', nonce.toString());
}

// Error handling
main()
  .then(() => {
    console.log('\n✅ All examples completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error:', error);
    process.exit(1);
  });
