# MandateKit Smart Contracts

Solidity smart contracts for the MandateKit recurring payment system.

## Prerequisites

- Node.js >= 18
- MATIC for deployment on Polygon mainnet
- PolygonScan API key for contract verification

## Installation

```bash
cd contracts
npm install
```

## Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Fill in your environment variables:
```env
POLYGON_RPC_URL=https://polygon-rpc.com
DEPLOYER_PRIVATE_KEY=your_private_key_here
POLYGONSCAN_API_KEY=your_api_key_here
FEE_COLLECTOR_ADDRESS=your_multisig_address
```

## Development

### Compile Contracts
```bash
npm run compile
```

### Run Tests
```bash
npm run test
```

### Run Local Node
```bash
npm run node
```

## Deployment

### Mumbai Testnet (Testing)
```bash
npm run deploy:mumbai
```

### Polygon Mainnet (Production)
```bash
npm run deploy:polygon
```

## Verify on PolygonScan

After deployment, verify the contract:
```bash
npx hardhat verify --network polygon <CONTRACT_ADDRESS> <FEE_COLLECTOR_ADDRESS>
```

## Contract Overview

### MandateRegistry

Main contract for managing recurring payment mandates.

**Key Features:**
- EIP-712 signature verification
- Pull-based payment execution
- Cadence enforcement (daily, weekly, monthly, yearly)
- Nonce-based replay protection
- Relayer fee system
- Max payment limits
- Time-bound mandates

**Core Functions:**
- `registerMandate()` - Register a new payment mandate
- `executePullPayment()` - Execute a scheduled payment
- `cancelMandate()` - Cancel an active mandate
- `getMandateInfo()` - Query mandate status

## Security Considerations

1. **Fee Collector**: Use a multisig wallet in production
2. **Relayer Authorization**: Only authorize trusted relayers
3. **Private Keys**: Never commit `.env` file with real keys
4. **Auditing**: Get contracts audited before mainnet deployment
5. **Upgradeability**: Consider using proxy pattern for upgrades

## Gas Optimization

- Optimized for 200 runs
- ReentrancyGuard on payment execution
- SafeERC20 for token transfers
- Efficient storage packing

## Integration with SDK

After deployment, update the SDK contract addresses in:
```
../src/contracts/index.ts
```

Replace the placeholder addresses with your deployed contract address:
```typescript
export const CONTRACT_ADDRESSES: Record<number, { registry: Address }> = {
  137: { registry: '0xYOUR_DEPLOYED_ADDRESS' as Address }, // Polygon
};
```

## License

MIT
