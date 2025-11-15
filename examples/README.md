# MandateKit Examples

This directory contains example implementations for different use cases.

## Setup

```bash
npm install
```

## Examples

### 1. Node.js Backend (`node-backend.ts`)

Demonstrates creating and managing mandates from a Node.js server.

```bash
PRIVATE_KEY=0x... REGISTRY_ADDRESS=0x... npm run node
```

Features:
- Creating monthly/weekly mandates
- Signature verification
- Nonce generation
- Batch operations

### 2. Browser React (`browser-react.tsx`)

React component for browser-based mandate creation with MetaMask.

Features:
- Wallet connection
- User-friendly subscription UI
- Error handling
- Real-time status updates

### 3. Relayer Service (`relayer-service.ts`)

Automated payment execution service.

```bash
RELAYER_PRIVATE_KEY=0x... RPC_URL=https://... REGISTRY_ADDRESS=0x... npm run relayer
```

Features:
- Scheduled execution
- Automatic payment processing
- Webhook notifications
- Graceful shutdown

### 4. Advanced Features (`advanced-features.ts`)

Demonstrates advanced SDK capabilities.

```bash
PRIVATE_KEY=0x... REGISTRY_ADDRESS=0x... npm run advanced
```

Features:
- Batch mandate creation
- Aave/Compound integration
- Vault mandates
- Session keys
- Comprehensive error handling

## Environment Variables

Create a `.env` file:

```env
# Required for all examples
PRIVATE_KEY=0x...
REGISTRY_ADDRESS=0x...

# For relayer
RELAYER_PRIVATE_KEY=0x...
RPC_URL=https://eth-mainnet.alchemyapi.io/v2/...
WEBHOOK_URL=https://your-api.com/webhooks/mandates

# Optional
CHAIN_ID=1
```

## Integration Guides

### Express.js API

```typescript
import express from 'express';
import { createMandateClient } from '@mandatekit/sdk/client';

const app = express();
app.use(express.json());

app.post('/api/mandates', async (req, res) => {
  try {
    const { signedMandate } = req.body;
    
    // Verify signature
    const verification = await client.verifyMandate(signedMandate);
    
    if (!verification.isValid) {
      return res.status(400).json({ 
        error: 'Invalid mandate',
        details: verification.errors 
      });
    }
    
    // Store in database
    await db.mandates.insert(signedMandate);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);
```

### Next.js App Router

```typescript
// app/api/mandates/route.ts
import { createMandateClient } from '@mandatekit/sdk/client';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { signedMandate } = await request.json();
  
  const client = createMandateClient({ /* config */ });
  const verification = await client.verifyMandate(signedMandate);
  
  if (!verification.isValid) {
    return NextResponse.json(
      { error: verification.errors },
      { status: 400 }
    );
  }
  
  return NextResponse.json({ success: true });
}
```

## Testing

Each example includes inline comments explaining the flow. You can modify them to test different scenarios:

- Different cadence intervals
- Various token addresses
- Expiration handling
- Error cases
- Batch operations

## Support

For more examples and guides, visit:
- [Documentation](../docs/API.md)
- [Main README](../README.md)
