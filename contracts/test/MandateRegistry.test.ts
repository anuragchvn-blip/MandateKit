import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import { MandateRegistry } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("MandateRegistry", function () {
  let registry: MandateRegistry;
  let token: any;
  let owner: SignerWithAddress;
  let subscriber: SignerWithAddress;
  let recipient: SignerWithAddress;
  let relayer: SignerWithAddress;

  const DOMAIN_NAME = "MandateRegistry";
  const DOMAIN_VERSION = "1";

  beforeEach(async function () {
    [owner, subscriber, recipient, relayer] = await ethers.getSigners();

    // Deploy mock ERC20 token
    const MockToken = await ethers.getContractFactory("MockERC20");
    token = await MockToken.deploy("Test USDC", "USDC", 6);
    await token.waitForDeployment();

    // Mint tokens to subscriber
    await token.mint(subscriber.address, ethers.parseUnits("10000", 6));

    // Deploy MandateRegistry
    const MandateRegistry = await ethers.getContractFactory("MandateRegistry");
    registry = await MandateRegistry.deploy(owner.address);
    await registry.waitForDeployment();

    // Approve registry to spend tokens
    await token.connect(subscriber).approve(
      await registry.getAddress(),
      ethers.parseUnits("10000", 6)
    );

    // Authorize relayer
    await registry.setRelayerAuthorization(relayer.address, true);
  });

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await registry.owner()).to.equal(owner.address);
    });

    it("Should set correct default relayer fee", async function () {
      expect(await registry.relayerFeeBps()).to.equal(50); // 0.5%
    });
  });

  describe("Mandate Registration", function () {
    it("Should register a valid mandate", async function () {
      const mandate = {
        subscriber: subscriber.address,
        token: await token.getAddress(),
        amount: ethers.parseUnits("100", 6),
        cadenceInterval: 1, // WEEKLY
        cadenceCount: 1,
        recipient: recipient.address,
        validAfter: await time.latest(),
        validBefore: (await time.latest()) + 365 * 24 * 60 * 60,
        nonce: 1,
        maxPayments: 12,
        metadata: "Test subscription",
      };

      const signature = await signMandate(mandate, subscriber);

      await expect(registry.registerMandate(mandate, signature))
        .to.emit(registry, "MandateRegistered");
    });

    it("Should reject invalid signature", async function () {
      const mandate = {
        subscriber: subscriber.address,
        token: await token.getAddress(),
        amount: ethers.parseUnits("100", 6),
        cadenceInterval: 1,
        cadenceCount: 1,
        recipient: recipient.address,
        validAfter: await time.latest(),
        validBefore: (await time.latest()) + 365 * 24 * 60 * 60,
        nonce: 1,
        maxPayments: 12,
        metadata: "Test",
      };

      // Sign with wrong account
      const signature = await signMandate(mandate, owner);

      await expect(
        registry.registerMandate(mandate, signature)
      ).to.be.revertedWithCustomError(registry, "InvalidSignature");
    });
  });

  describe("Payment Execution", function () {
    it("Should execute payment successfully", async function () {
      const mandate = {
        subscriber: subscriber.address,
        token: await token.getAddress(),
        amount: ethers.parseUnits("100", 6),
        cadenceInterval: 1,
        cadenceCount: 1,
        recipient: recipient.address,
        validAfter: await time.latest(),
        validBefore: (await time.latest()) + 365 * 24 * 60 * 60,
        nonce: 1,
        maxPayments: 12,
        metadata: "Test",
      };

      const signature = await signMandate(mandate, subscriber);
      await registry.registerMandate(mandate, signature);

      const recipientBalanceBefore = await token.balanceOf(recipient.address);

      await registry.connect(relayer).executePullPayment(mandate, signature);

      const recipientBalanceAfter = await token.balanceOf(recipient.address);
      
      // Should receive amount minus relayer fee (0.5%)
      const expectedAmount = ethers.parseUnits("99.5", 6); // 100 - 0.5%
      expect(recipientBalanceAfter - recipientBalanceBefore).to.equal(expectedAmount);
    });

    it("Should enforce cadence timing", async function () {
      const mandate = {
        subscriber: subscriber.address,
        token: await token.getAddress(),
        amount: ethers.parseUnits("100", 6),
        cadenceInterval: 1, // WEEKLY
        cadenceCount: 1,
        recipient: recipient.address,
        validAfter: await time.latest(),
        validBefore: (await time.latest()) + 365 * 24 * 60 * 60,
        nonce: 1,
        maxPayments: 12,
        metadata: "Test",
      };

      const signature = await signMandate(mandate, subscriber);
      await registry.registerMandate(mandate, signature);

      // First execution
      await registry.connect(relayer).executePullPayment(mandate, signature);

      // Try immediate second execution (should fail)
      await expect(
        registry.connect(relayer).executePullPayment(mandate, signature)
      ).to.be.revertedWithCustomError(registry, "CadenceViolation");

      // Advance time by 1 week
      await time.increase(7 * 24 * 60 * 60);

      // Should succeed now
      await registry.connect(relayer).executePullPayment(mandate, signature);
    });
  });

  // Helper function to sign mandate
  async function signMandate(mandate: any, signer: SignerWithAddress) {
    const domain = {
      name: DOMAIN_NAME,
      version: DOMAIN_VERSION,
      chainId: (await ethers.provider.getNetwork()).chainId,
      verifyingContract: await registry.getAddress(),
    };

    const types = {
      Mandate: [
        { name: "subscriber", type: "address" },
        { name: "token", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "cadenceInterval", type: "uint8" },
        { name: "cadenceCount", type: "uint256" },
        { name: "recipient", type: "address" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "maxPayments", type: "uint256" },
        { name: "metadata", type: "string" },
      ],
    };

    return await signer.signTypedData(domain, types, mandate);
  }
});

// Mock ERC20 contract for testing
