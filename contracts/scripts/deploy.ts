import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Fee collector address (should be a multisig in production)
  const feeCollector = process.env.FEE_COLLECTOR_ADDRESS || deployer.address;

  console.log("\n📋 Deployment Configuration:");
  console.log("  Fee Collector:", feeCollector);
  console.log("  Network:", (await ethers.provider.getNetwork()).name);
  console.log("  Chain ID:", (await ethers.provider.getNetwork()).chainId);

  // Deploy MandateRegistry
  console.log("\n🚀 Deploying MandateRegistry...");
  const MandateRegistry = await ethers.getContractFactory("MandateRegistry");
  const registry = await MandateRegistry.deploy(feeCollector);

  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();

  console.log("\n✅ MandateRegistry deployed to:", registryAddress);

  // Authorize deployer as relayer for testing
  console.log("\n🔐 Authorizing deployer as relayer...");
  const tx = await registry.setRelayerAuthorization(deployer.address, true);
  await tx.wait();
  console.log("✅ Deployer authorized as relayer");

  // Display deployment summary
  console.log("\n" + "=".repeat(60));
  console.log("📝 DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Contract Address:", registryAddress);
  console.log("Deployer:", deployer.address);
  console.log("Fee Collector:", feeCollector);
  console.log("Relayer Fee:", "0.5% (50 basis points)");
  console.log("=".repeat(60));

  console.log("\n🔧 Next Steps:");
  console.log("1. Update SDK contract addresses in src/contracts/index.ts");
  console.log("2. Verify contract on PolygonScan:");
  console.log(`   npx hardhat verify --network polygon ${registryAddress} ${feeCollector}`);
  console.log("3. Set up authorized relayers");
  console.log("4. Configure fee collector (multisig recommended)");

  // Save deployment info
  const deployment = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    contractAddress: registryAddress,
    deployer: deployer.address,
    feeCollector: feeCollector,
    deployedAt: new Date().toISOString(),
    blockNumber: await ethers.provider.getBlockNumber(),
  };

  console.log("\n💾 Deployment Info:");
  console.log(JSON.stringify(deployment, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
