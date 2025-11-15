# MandateKit SDK - Development Guide

## Project Structure

```
MandateKit/
├── src/                      # Source code
│   ├── types/               # TypeScript type definitions
│   ├── errors/              # Custom error classes
│   ├── utils/               # Utility functions
│   │   ├── crypto.ts       # Cryptographic helpers
│   │   ├── cadence.ts      # Payment scheduling
│   │   └── validation.ts   # Input validation
│   ├── client/              # MandateClient module
│   ├── relayer/             # RelayerClient module
│   ├── contracts/           # Contract ABIs and bindings
│   ├── adapters/            # Protocol adapters
│   └── index.ts             # Main entry point
├── examples/                # Usage examples
├── docs/                    # Documentation
├── dist/                    # Compiled output (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Development Workflow

### 1. Install Dependencies

```bash
npm install
```

### 2. Development Mode

Watch for changes and rebuild:

```bash
npm run dev
```

### 3. Build

Compile TypeScript to JavaScript:

```bash
npm run build
```

Output goes to `dist/` directory with:
- Compiled JavaScript files
- Type declaration files (`.d.ts`)
- Source maps

### 4. Testing

Run tests (when implemented):

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:coverage
```

### 5. Linting

Check code quality:

```bash
npm run lint
```

Fix auto-fixable issues:

```bash
npm run lint -- --fix
```

### 6. Formatting

Format code with Prettier:

```bash
npm run format
```

## Architecture Decisions

### 1. Factory Pattern over Classes

✅ **Chosen:** Factory functions
❌ **Avoided:** Class-based API

**Reasoning:**
- Better tree-shaking
- More functional composition
- Easier testing
- Follows viem/wagmi patterns

```typescript
// ✅ Good - Factory function
export function createMandateClient(config) { ... }

// ❌ Avoid - Class
export class MandateClient { ... }
```

### 2. Modular Exports

✅ **Chosen:** Subpath exports
❌ **Avoided:** Barrel exports of everything

**Reasoning:**
- Better tree-shaking
- Explicit imports
- Reduced bundle size

```typescript
// ✅ Good - Import only what you need
import { createMandateClient } from '@mandatekit/sdk/client';
import { cadenceToSeconds } from '@mandatekit/sdk/utils';

// ❌ Avoid - Importing everything
import { createMandateClient, cadenceToSeconds } from '@mandatekit/sdk';
```

### 3. Viem Integration

✅ **Chosen:** Viem as peer dependency
❌ **Avoided:** ethers.js or web3.js

**Reasoning:**
- Modern, TypeScript-first
- Better performance
- Smaller bundle size
- Active development
- Similar API to wagmi

### 4. Pure Functions for Crypto

✅ **Chosen:** Pure utility functions
❌ **Avoided:** Stateful crypto objects

**Reasoning:**
- Easier to test
- No side effects
- Predictable behavior
- Composable

### 5. Descriptive Errors

✅ **Chosen:** Custom error classes with details
❌ **Avoided:** Generic error messages

**Reasoning:**
- Better developer experience
- Actionable error messages
- Type-safe error handling
- Structured error details

## Adding New Features

### 1. New Utility Function

```typescript
// src/utils/newfeature.ts
export function newUtility(param: Type): ReturnType {
  // Implementation
}

// src/utils/index.ts
export * from './newfeature.js';
```

### 2. New Adapter

```typescript
// src/adapters/protocol.ts
export interface ProtocolConfig {
  // Config types
}

export function createProtocolAdapter(config: ProtocolConfig) {
  // Implementation
}

// src/adapters/index.ts
export * from './protocol.js';
```

### 3. New Error Type

```typescript
// src/errors/index.ts
export class NewError extends MandateKitError {
  constructor(message: string, details?: unknown) {
    super(message, 'NEW_ERROR_CODE', details);
    this.name = 'NewError';
  }
}
```

## Testing Strategy

### Unit Tests

Test pure functions in isolation:

```typescript
import { describe, it, expect } from 'vitest';
import { cadenceToSeconds } from '../utils/cadence';

describe('cadenceToSeconds', () => {
  it('converts daily cadence correctly', () => {
    expect(cadenceToSeconds({ interval: 'daily', count: 1 }))
      .toBe(86400);
  });
});
```

### Integration Tests

Test full workflows:

```typescript
import { createMandateClient } from '../client';
import { privateKeyToAccount } from 'viem/accounts';

describe('MandateClient', () => {
  it('signs and verifies mandate', async () => {
    const account = privateKeyToAccount('0x...');
    const client = createMandateClient({ domain, account });
    
    const signed = await client.signMandate({ ... });
    const result = await client.verifyMandate(signed);
    
    expect(result.isValid).toBe(true);
  });
});
```

## Publishing

### 1. Version Bump

```bash
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0
```

### 2. Build

```bash
npm run build
```

### 3. Publish to npm

```bash
npm publish
```

### 4. Create Git Tag

```bash
git tag v1.0.0
git push --tags
```

## Performance Optimization

### 1. Tree-Shaking

Ensure exports are side-effect free:

```json
// package.json
{
  "sideEffects": false
}
```

### 2. Bundle Size

Monitor bundle size:

```bash
npx bundlesize
```

### 3. Type Generation

Keep types minimal and precise:

```typescript
// ✅ Good - Precise types
export function func(x: number): string { ... }

// ❌ Avoid - Any types
export function func(x: any): any { ... }
```

## Security Best Practices

### 1. Private Key Handling

Never log or expose private keys:

```typescript
// ✅ Good
const account = privateKeyToAccount(process.env.PRIVATE_KEY);

// ❌ Avoid
console.log('Key:', process.env.PRIVATE_KEY);
```

### 2. Input Validation

Always validate inputs:

```typescript
export function processMandate(mandate: Mandate) {
  validateMandate(mandate); // ✅ Validate first
  // Then process
}
```

### 3. Nonce Management

Use cryptographically secure nonces:

```typescript
export function generateNonce(): bigint {
  // Use crypto.getRandomValues, not Math.random()
}
```

## Troubleshooting

### Build Errors

**Issue:** TypeScript errors during build

**Solution:**
```bash
npm run build -- --noEmit  # Check for type errors only
npx tsc --showConfig        # Verify tsconfig
```

### Import Errors

**Issue:** Module not found

**Solution:**
- Check `package.json` exports
- Verify `.js` extensions in imports
- Ensure `type: "module"` is set

### Type Errors with Viem

**Issue:** Viem types not found

**Solution:**
```bash
npm install --save-dev viem@^2.0.0
```

## Resources

- [Viem Documentation](https://viem.sh)
- [EIP-712 Specification](https://eips.ethereum.org/EIPS/eip-712)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [ESM in Node.js](https://nodejs.org/api/esm.html)
