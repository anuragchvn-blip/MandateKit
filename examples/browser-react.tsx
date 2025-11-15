/**
 * Browser Frontend Example (React)
 * Demonstrates how to integrate MandateKit with a React application
 */

import { useState } from 'react';
import { createMandateClient } from '@mandatekit/sdk/client';
import { createWalletClient, custom } from 'viem';
import { mainnet } from 'viem/chains';
import type { SignedMandate } from '@mandatekit/sdk';

const REGISTRY_ADDRESS = '0x...'; // Your registry contract address
const USDC_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

function MandateKitExample() {
  const [account, setAccount] = useState<string | null>(null);
  const [mandate, setMandate] = useState<SignedMandate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Connect wallet
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        throw new Error('Please install MetaMask');
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });
      setAccount(accounts[0]);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  // Create a subscription mandate
  const createSubscription = async () => {
    if (!account) {
      setError('Please connect wallet first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create wallet client
      const walletClient = createWalletClient({
        chain: mainnet,
        transport: custom(window.ethereum),
      });

      // Initialize MandateKit client
      const client = createMandateClient({
        domain: {
          name: 'MandateRegistry',
          version: '1',
          chainId: mainnet.id,
          verifyingContract: REGISTRY_ADDRESS,
        },
        walletClient,
        address: account,
      });

      // Create monthly subscription
      const signedMandate = await client.signMandate({
        subscriber: account,
        token: USDC_ADDRESS,
        amount: '10000000', // 10 USDC
        cadence: {
          interval: 'monthly',
          count: 1,
        },
        recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
        validAfter: Math.floor(Date.now() / 1000),
        validBefore: Math.floor(Date.now() / 1000) + 31536000, // 1 year
        metadata: 'Premium Subscription',
      });

      setMandate(signedMandate);
      
      // Send to your backend for registration
      await fetch('/api/mandates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signedMandate),
      });

      alert('Subscription created successfully!');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">MandateKit Subscription Example</h1>

      {/* Connect Wallet */}
      {!account ? (
        <button
          onClick={connectWallet}
          className="bg-blue-500 text-white px-6 py-2 rounded"
        >
          Connect Wallet
        </button>
      ) : (
        <div className="mb-4">
          <p className="text-sm text-gray-600">Connected: {account}</p>
        </div>
      )}

      {/* Create Subscription */}
      {account && (
        <div className="space-y-4">
          <div className="border p-4 rounded">
            <h2 className="font-semibold mb-2">Monthly Subscription</h2>
            <p className="text-sm text-gray-600 mb-2">
              10 USDC per month • Charged automatically
            </p>
            <button
              onClick={createSubscription}
              disabled={loading}
              className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Subscribe'}
            </button>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {mandate && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              <p className="font-semibold">Subscription Active!</p>
              <p className="text-sm mt-1">
                Mandate ID: {mandate.signature.slice(0, 10)}...
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MandateKitExample;
