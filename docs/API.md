# MandateKit SDK - API Documentation

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Core Concepts](#core-concepts)
- [API Reference](#api-reference)
- [Examples](#examples)
- [Best Practices](#best-practices)

## Installation

```bash
npm install @mandatekit/sdk viem
```

## Quick Start

### Node.js Backend

```typescript
import { createMandateClient } from '@mandatekit/sdk/client';
import { privateKeyToAccount } from 'viem/accounts';

const account = privateKeyToAccount('0x...');
const client = createMandateClient({
  domain: {
    name: 'MandateRegistry',
    version: '1',
    chainId: 1,
    verifyingContract: '0x...',
  },
  account,
});

const mandate = await client.signMandate({
  subscriber: account.address,
  token: '0xUSDC...',
  amount: '10000000',
  cadence: { interval: 'monthly', count: 1 },
  recipient: '0x456...',
  validAfter: Math.floor(Date.now() / 1000),
  validBefore: Math.floor(Date.now() / 1000) + 31536000,
});
```

### Browser Frontend

```typescript
import { createMandateClient } from '@mandatekit/sdk/client';
import { createWalletClient, custom } from 'viem';
import { mainnet } from 'viem/chains';

const walletClient = createWalletClient({
  chain: mainnet,
  transport: custom(window.ethereum),
});

const [address] = await walletClient.getAddresses();
const client = createMandateClient({
  domain: { ... },
  walletClient,
  address,
});
```

## Core Concepts

### Mandates

A **mandate** is an authorization for recurring payments. It contains:

- **Subscriber**: Address authorizing the payments
- **Token**: ERC-20 token address
- **Amount**: Payment amount per execution
- **Cadence**: Payment frequency (daily, weekly, monthly, yearly, custom)
- **Recipient**: Address receiving payments
- **Validity Period**: Time window (validAfter to validBefore)
- **Nonce**: Unique identifier for replay protection

### Cadence Types

```typescript
// Daily payments
{ interval: 'daily', count: 1 }

// Every 2 weeks
{ interval: 'weekly', count: 2 }

// Monthly
{ interval: 'monthly', count: 1 }

// Custom interval (in seconds)
{ interval: 'custom', count: 1, customSeconds: 2592000 }
```

### Signature Verification

All mandates use EIP-712 typed signatures for:
- Phishing protection
- Human-readable signing
- Replay attack prevention
- Standard compliance

## API Reference

### MandateClient

#### `createMandateClient(config)`

Creates a client for mandate operations.

**Parameters:**
- `domain`: EIP-712 domain configuration
- `account`: (Optional) Private key account for Node.js
- `walletClient`: (Optional) Wallet client for browser
- `address`: (Optional) Address when using walletClient

**Returns:** `MandateClient`

#### `client.signMandate(params)`

Signs a new mandate.

**Parameters:**
- `subscriber`: Address
- `token`: Address
- `amount`: string | bigint
- `cadence`: Cadence
- `recipient`: Address
- `validAfter`: number
- `validBefore`: number
- `nonce`: (Optional) bigint
- `maxPayments`: (Optional) number
- `metadata`: (Optional) string

**Returns:** `Promise<SignedMandate>`

#### `client.verifyMandate(signedMandate)`

Verifies a signed mandate.

**Returns:** `Promise<VerificationResult>`

#### `client.getMandateId(mandate)`

Gets unique ID for a mandate.

**Returns:** `Hex`

### RelayerClient

#### `createRelayerClient(config, publicClient, walletClient, domain)`

Creates a relayer for automated execution.

**Returns:** `RelayerClient`

#### `relayer.scheduleMandate(signedMandate)`

Schedules a mandate for execution.

**Returns:** `Promise<ExecutionPlan>`

#### `relayer.executePullPayment(mandateId)`

Executes a payment for a mandate.

**Returns:** `Promise<PaymentRecord>`

### Utilities

#### Cadence Functions

```typescript
// Convert cadence to seconds
cadenceToSeconds(cadence: Cadence): number

// Calculate next execution time
calculateNextExecution(lastTime: number, cadence: Cadence): number

// Check if payment is due
isPaymentDue(lastTime: number, cadence: Cadence, now?: number): boolean

// Generate human-readable description
describeCadence(cadence: Cadence): string

// Generate payment schedule
generateExecutionSchedule(start: number, end: number, cadence: Cadence): number[]
```

#### Validation Functions

```typescript
// Validate mandate structure
validateMandate(mandate: Mandate): void

// Check if mandate is active
isMandateActive(mandate: Mandate, now?: number): boolean

// Comprehensive execution verification
verifyMandateForExecution(
  mandate: Mandate,
  executionCount: number,
  lastExecutionTime?: number,
  now?: number
): VerificationResult
```

### Adapters

#### Permit2

```typescript
import { createPermit2Approval, PERMIT2_ADDRESS } from '@mandatekit/sdk/adapters';

const permit2Data = createPermit2Approval(mandate, signature);
```

#### Gnosis Safe

```typescript
import { createVaultMandate } from '@mandatekit/sdk/adapters';

const vaultMandate = createVaultMandate(mandate, {
  vaultAddress: '0x...',
  vaultType: 'gnosis-safe',
  threshold: 2,
});
```

#### Account Abstraction

```typescript
import { createMandateUserOp } from '@mandatekit/sdk/adapters';

const userOp = await createMandateUserOp(mandate, {
  paymasterAddress: '0x...',
  type: 'verifying',
});
```

#### Aave Integration

```typescript
import { AaveAdapter } from '@mandatekit/sdk/adapters';

const aaveMandate = AaveAdapter.createATokenMandate(
  mandate,
  aTokenAddress
);
```

## Error Handling

MandateKit provides descriptive error classes:

```typescript
import {
  ValidationError,
  ExpiredMandateError,
  InvalidSignatureError,
  CadenceViolationError,
  NonceAlreadyUsedError,
} from '@mandatekit/sdk';

try {
  await client.signMandate({ ... });
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Validation failed:', error.message);
    console.error('Field:', error.details?.field);
  }
  if (error instanceof ExpiredMandateError) {
    console.error('Mandate expired at:', error.details?.validBefore);
  }
}
```

## Best Practices

### 1. Nonce Management

Always use fresh nonces to prevent replay attacks:

```typescript
const nonce = client.generateNonce();
const mandate = await client.signMandate({ ...params, nonce });
```

### 2. Validation

Validate mandates before signing:

```typescript
import { validateMandate } from '@mandatekit/sdk';

try {
  validateMandate(mandate);
  const signed = await client.signMandate(mandate);
} catch (error) {
  // Handle validation errors
}
```

### 3. Time Windows

Set appropriate validity periods:

```typescript
const now = Math.floor(Date.now() / 1000);
const oneYear = 31536000;

const mandate = {
  validAfter: now + 3600, // Start in 1 hour
  validBefore: now + oneYear, // Valid for 1 year
  // ...
};
```

### 4. Gas Optimization

Use Permit2 to save on approval gas:

```typescript
import { PERMIT2_ADDRESS, createPermit2Approval } from '@mandatekit/sdk/adapters';

// User signs Permit2 approval
const permit2Data = createPermit2Approval(mandate, permit2Signature);
// No separate token approval transaction needed
```

### 5. Error Handling

Always handle errors gracefully:

```typescript
try {
  const result = await relayer.executePullPayment(mandateId);
} catch (error) {
  if (error instanceof CadenceViolationError) {
    // Payment too early, wait for next execution time
    console.log('Next execution:', error.details?.nextAllowedExecution);
  }
}
```

### 6. Security

- ✅ Always verify signatures before execution
- ✅ Use nonces to prevent replay attacks
- ✅ Set reasonable validity periods
- ✅ Implement maxPayments limits
- ✅ Monitor mandate execution

## Support

- GitHub Issues: https://github.com/anuragchvn-blip/MandateKit/issues
- Documentation: https://mandatekit.dev/docs
- Discord: https://discord.gg/mandatekit
