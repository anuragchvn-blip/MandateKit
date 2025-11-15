#!/bin/bash

# MandateKit SDK Build and Test Script

set -e  # Exit on error

echo "🚀 MandateKit SDK - Build Pipeline"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Clean
echo -e "\n${YELLOW}📦 Step 1: Cleaning build artifacts...${NC}"
rm -rf dist/
rm -rf node_modules/.cache/

# Step 2: Install dependencies
echo -e "\n${YELLOW}📥 Step 2: Installing dependencies...${NC}"
npm ci

# Step 3: Lint
echo -e "\n${YELLOW}🔍 Step 3: Linting code...${NC}"
npm run lint

# Step 4: Type check
echo -e "\n${YELLOW}📝 Step 3: Type checking...${NC}"
npx tsc --noEmit

# Step 5: Build
echo -e "\n${YELLOW}🔨 Step 5: Building SDK...${NC}"
npm run build

# Step 6: Check build output
echo -e "\n${YELLOW}✅ Step 6: Verifying build...${NC}"
if [ ! -d "dist" ]; then
  echo -e "${RED}❌ Error: dist/ directory not found${NC}"
  exit 1
fi

if [ ! -f "dist/index.js" ]; then
  echo -e "${RED}❌ Error: dist/index.js not found${NC}"
  exit 1
fi

if [ ! -f "dist/index.d.ts" ]; then
  echo -e "${RED}❌ Error: dist/index.d.ts not found${NC}"
  exit 1
fi

# Step 7: Check package size
echo -e "\n${YELLOW}📊 Step 7: Checking package size...${NC}"
npm pack --dry-run

# Success!
echo -e "\n${GREEN}✅ Build completed successfully!${NC}"
echo -e "${GREEN}=================================${NC}"
echo -e "Output: dist/"
echo -e "Next steps:"
echo -e "  - Run examples: cd examples && npm install && npm run node"
echo -e "  - Publish: npm publish"
