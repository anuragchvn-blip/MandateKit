# 🚀 How to Run MandateKit Examples

## Quick Start (No Setup Required)

The easiest way to test the SDK is to run the examples with demo values:

### Step 1: Navigate to examples folder
```bash
cd examples
```

### Step 2: Run the Node.js example
```bash
npm run node
```

This will run with demo/placeholder values to show you how the SDK works.

## Running with Real Values

To use the examples with real blockchain data, you need:

### 1. Get a Private Key
```bash
# Generate a test wallet or use an existing one
# ⚠️ NEVER use real funds for testing!
```

### 2. Set Environment Variables

**Windows PowerShell:**
```powershell
$env:PRIVATE_KEY="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
$env:REGISTRY_ADDRESS="0x5FbDB2315678afecb367f032d93F642f64180aa3"
npm run node
```

**Windows CMD:**
```cmd
set PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
set REGISTRY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
npm run node
```

**Linux/Mac:**
```bash
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
REGISTRY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3 \
npm run node
```

### 3. Or Create a .env file (Recommended)

Create `examples/.env`:
```env
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
REGISTRY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Then install dotenv:
```bash
npm install dotenv
```

## Available Examples

### 1. **node-backend.ts** - Basic Backend Example
```bash
npm run node
```
Shows:
- Creating mandates
- Signing with private key
- Verifying signatures
- Generating nonces

### 2. **advanced-features.ts** - Advanced Patterns
```bash
npm run advanced
```
Shows:
- Batch operations
- Adapters (Aave, Vault)
- Error handling
- Schedule generation

### 3. **relayer-service.ts** - Automated Relayer
```bash
RELAYER_PRIVATE_KEY=0x... RPC_URL=https://... npm run relayer
```
Shows:
- Automated payment execution
- Scheduling
- Webhook notifications

### 4. **browser-react.tsx** - Frontend Example
This is a React component. Copy it into your React app to use it.

## Troubleshooting

### Error: "Cannot find module 'tsx'"
```bash
# Install dependencies
npm install
```

### Error: "PRIVATE_KEY is not defined"
```bash
# Set environment variable or use demo mode
$env:PRIVATE_KEY="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
```

### Error: "Cannot find module '@mandatekit/sdk'"
```bash
# Build the main SDK first
cd ..
npm run build
cd examples
```

## Demo Values

For testing purposes (Hardhat default account):
```
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
REGISTRY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

⚠️ **Never use these values with real funds!**

## Next Steps

1. ✅ Run `npm run node` to see basic example
2. ✅ Check the output to understand the SDK
3. ✅ Modify the examples to experiment
4. ✅ Read [API Documentation](../docs/API.md) for full reference
5. ✅ Integrate into your own project

## Need Help?

- Read the [API Documentation](../docs/API.md)
- Check [Getting Started Guide](../GETTING_STARTED.md)
- Review inline comments in example files
- Open an issue on GitHub
