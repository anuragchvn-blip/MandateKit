# 🚀 Getting Started with MandateKit SDK

Welcome to MandateKit! This guide will help you set up and start using the SDK.

## Prerequisites

- Node.js 18+ or 20+
- npm or yarn
- Basic understanding of TypeScript and Ethereum

## Installation Options

### Option 1: Install from npm (when published)

```bash
npm install @mandatekit/sdk viem
```

### Option 2: Install from source (for development)

```bash
git clone https://github.com/anuragchvn-blip/MandateKit.git
cd MandateKit
npm install
npm run build
```

## Basic Setup

### 1. Backend (Node.js) Setup

Create a new file `app.ts`:

```typescript
import { createMandateClient } from '@mandatekit/sdk/client';
import { privateKeyToAccount } from 'viem/accounts';

// Load configuration
const PRIVATE_KEY = process.env.PRIVATE_KEY as `0x${string}`;
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS as `0x${string}`;

async function main() {
  // Create account from private key
  const account = privateKeyToAccount(PRIVATE_KEY);
  
  // Initialize client
  const client = createMandateClient({
    domain: {
      name: 'MandateRegistry',
      version: '1',
      chainId: 1,
      verifyingContract: REGISTRY_ADDRESS,
    },
    account,
  });
  
  // Create a mandate
  const mandate = await client.signMandate({
    subscriber: account.address,
    token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
    amount: '10000000', // 10 USDC
    cadence: { interval: 'monthly', count: 1 },
    recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    validAfter: Math.floor(Date.now() / 1000),
    validBefore: Math.floor(Date.now() / 1000) + 31536000,
    metadata: 'My Subscription',
  });
  
  console.log('✅ Mandate created:', client.getMandateId(mandate));
}

main();
```

Run it:

```bash
PRIVATE_KEY=0x... REGISTRY_ADDRESS=0x... npx tsx app.ts
```

### 2. Frontend (React) Setup

Install additional dependencies:

```bash
npm install @mandatekit/sdk viem wagmi
```

Create a React component:

```tsx
import { useState } from 'react';
import { createMandateClient } from '@mandatekit/sdk/client';
import { useWalletClient, useAccount } from 'wagmi';

export function CreateSubscription() {
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const [loading, setLoading] = useState(false);

  const createSubscription = async () => {
    if (!address || !walletClient) return;
    
    setLoading(true);
    try {
      const client = createMandateClient({
        domain: {
          name: 'MandateRegistry',
          version: '1',
          chainId: 1,
          verifyingContract: '0x...',
        },
        walletClient,
        address,
      });

      const mandate = await client.signMandate({
        subscriber: address,
        token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        amount: '10000000',
        cadence: { interval: 'monthly', count: 1 },
        recipient: '0x...',
        validAfter: Math.floor(Date.now() / 1000),
        validBefore: Math.floor(Date.now() / 1000) + 31536000,
      });

      console.log('Mandate created:', mandate);
      // Send to backend or contract
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={createSubscription} disabled={loading}>
      {loading ? 'Creating...' : 'Subscribe'}
    </button>
  );
}
```

## Common Use Cases

### 1. Monthly Subscription

```typescript
const mandate = await client.signMandate({
  subscriber: account.address,
  token: USDC_ADDRESS,
  amount: '10000000', // 10 USDC
  cadence: { interval: 'monthly', count: 1 },
  recipient: SERVICE_ADDRESS,
  validAfter: Math.floor(Date.now() / 1000),
  validBefore: Math.floor(Date.now() / 1000) + 31536000,
  metadata: 'Premium Subscription',
});
```

### 2. Weekly Payment

```typescript
const mandate = await client.signMandate({
  subscriber: account.address,
  token: DAI_ADDRESS,
  amount: '50000000000000000000', // 50 DAI
  cadence: { interval: 'weekly', count: 1 },
  recipient: RECIPIENT_ADDRESS,
  validAfter: Math.floor(Date.now() / 1000),
  validBefore: Math.floor(Date.now() / 1000) + 7776000, // 90 days
  maxPayments: 12, // Limit to 12 payments
});
```

### 3. Custom Interval

```typescript
const mandate = await client.signMandate({
  subscriber: account.address,
  token: TOKEN_ADDRESS,
  amount: '1000000',
  cadence: {
    interval: 'custom',
    count: 1,
    customSeconds: 432000, // 5 days
  },
  recipient: RECIPIENT_ADDRESS,
  validAfter: Math.floor(Date.now() / 1000),
  validBefore: Math.floor(Date.now() / 1000) + 31536000,
});
```

## Environment Variables

Create a `.env` file:

```env
# Required
PRIVATE_KEY=0x...
REGISTRY_ADDRESS=0x...

# Optional
CHAIN_ID=1
RPC_URL=https://eth-mainnet.alchemyapi.io/v2/...
```

## Testing Your Integration

### 1. Verify Signature

```typescript
const result = await client.verifyMandate(signedMandate);
console.log('Is valid:', result.isValid);
console.log('Errors:', result.errors);
```

### 2. Check Cadence

```typescript
import { describeCadence, cadenceToSeconds } from '@mandatekit/sdk/utils';

const description = describeCadence(mandate.cadence);
const seconds = cadenceToSeconds(mandate.cadence);

console.log('Cadence:', description);
console.log('Interval:', seconds, 'seconds');
```

### 3. Calculate Schedule

```typescript
import { generateExecutionSchedule } from '@mandatekit/sdk/utils';

const schedule = generateExecutionSchedule(
  mandate.validAfter,
  mandate.validBefore,
  mandate.cadence
);

console.log('Payment dates:', schedule);
```

## Error Handling

Always wrap SDK calls in try-catch:

```typescript
import {
  ValidationError,
  ExpiredMandateError,
  InvalidSignatureError,
} from '@mandatekit/sdk';

try {
  const mandate = await client.signMandate({ ... });
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Validation failed:', error.message);
  } else if (error instanceof ExpiredMandateError) {
    console.error('Mandate expired:', error.details);
  } else if (error instanceof InvalidSignatureError) {
    console.error('Invalid signature:', error.message);
  } else {
    console.error('Unknown error:', error);
  }
}
```

## Next Steps

1. **Read the full API docs**: [`docs/API.md`](docs/API.md)
2. **Check examples**: [`examples/`](examples/)
3. **Explore adapters**: Permit2, Vaults, AA in [`src/adapters/`](src/adapters/)
4. **Build a relayer**: See [`examples/relayer-service.ts`](examples/relayer-service.ts)

## Resources

- **API Documentation**: Full API reference in `docs/API.md`
- **Development Guide**: Contributing guide in `docs/DEVELOPMENT.md`
- **Examples**: Working code in `examples/`
- **GitHub**: https://github.com/anuragchvn-blip/MandateKit

## Need Help?

- Open an issue on GitHub
- Check existing examples
- Read the API documentation
- Review the tests (when available)

## Quick Links

- 📖 [API Reference](docs/API.md)
- 🛠️ [Development Guide](docs/DEVELOPMENT.md)
- 💡 [Examples](examples/)
- 📦 [Project Summary](PROJECT_SUMMARY.md)

---

**Happy Building! 🚀**
