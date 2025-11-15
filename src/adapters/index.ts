/**
 * Adapters for protocol integrations (Permit2, Vaults, Account Abstraction)
 * @module adapters
 */

import type { Address, Hex } from 'viem';
import type { Mandate } from '../types/index.js';

/**
 * Permit2 adapter for gasless approvals
 * Integrates with Uniswap's Permit2 contract for better UX
 */

/**
 * Permit2 signature data
 */
export interface Permit2Data {
  /** Token to permit */
  token: Address;
  /** Amount to permit */
  amount: bigint;
  /** Expiration timestamp */
  expiration: number;
  /** Nonce for replay protection */
  nonce: bigint;
  /** Permit2 signature */
  signature: Hex;
}

/**
 * Permit2 contract address (same across all networks)
 */
export const PERMIT2_ADDRESS = '0x000000000022D473030F116dDEE9F6B43aC78BA3' as Address;

/**
 * Create Permit2 approval data for a mandate
 *
 * @param mandate - Mandate requiring token approval
 * @param permit2Signature - Permit2 signature from user
 * @returns Permit2 data for batch processing
 *
 * @example
 * ```typescript
 * const permit2Data = createPermit2Approval(mandate, signature);
 * // Use this data when executing mandate to avoid separate approve tx
 * ```
 */
export function createPermit2Approval(mandate: Mandate, permit2Signature: Hex): Permit2Data {
  return {
    token: mandate.token,
    amount: BigInt(mandate.amount),
    expiration: mandate.validBefore,
    nonce: BigInt(mandate.nonce),
    signature: permit2Signature,
  };
}

/**
 * Vault adapter for institutional integrations
 * Allows mandates to be funded from vault contracts
 */

/**
 * Vault configuration
 */
export interface VaultConfig {
  /** Vault contract address */
  vaultAddress: Address;
  /** Vault type (multisig, timelock, etc.) */
  vaultType: 'gnosis-safe' | 'timelock' | 'custom';
  /** Required signatures count (for multisig) */
  threshold?: number;
}

/**
 * Vault mandate wrapper
 */
export interface VaultMandate extends Mandate {
  /** Vault configuration */
  vault: VaultConfig;
  /** Additional signers (for multisig vaults) */
  additionalSigners?: Address[];
}

/**
 * Create a vault-backed mandate
 *
 * @param mandate - Base mandate
 * @param vaultConfig - Vault configuration
 * @returns Vault mandate with vault metadata
 *
 * @example
 * ```typescript
 * const vaultMandate = createVaultMandate(mandate, {
 *   vaultAddress: '0x...',
 *   vaultType: 'gnosis-safe',
 *   threshold: 2,
 * });
 * ```
 */
export function createVaultMandate(mandate: Mandate, vaultConfig: VaultConfig): VaultMandate {
  return {
    ...mandate,
    vault: vaultConfig,
    // Subscriber should be the vault address
    subscriber: vaultConfig.vaultAddress,
  };
}

/**
 * Gnosis Safe adapter helpers
 */
export const GnosisSafeAdapter = {
  /**
   * Encode mandate execution for Gnosis Safe
   */
  encodeExecution(_mandate: Mandate): Hex {
    // In real implementation, this would encode the proper calldata
    return '0x...' as Hex;
  },

  /**
   * Get required signers for a Safe transaction
   */
  async getRequiredSigners(_safeAddress: Address, _threshold: number): Promise<Address[]> {
    // In real implementation, this would query the Safe contract
    return [] as Address[];
  },
};

/**
 * Account Abstraction (ERC-4337) adapter
 * Integrates with smart contract wallets and paymasters
 */

/**
 * Paymaster configuration for gas sponsorship
 */
export interface PaymasterConfig {
  /** Paymaster contract address */
  paymasterAddress: Address;
  /** Paymaster type */
  type: 'verifying' | 'deposit' | 'token';
  /** Token for gas payment (if token paymaster) */
  gasToken?: Address;
  /** Maximum gas sponsorship */
  maxGasSponsorship?: bigint;
}

/**
 * User operation for account abstraction
 */
export interface UserOperation {
  sender: Address;
  nonce: bigint;
  initCode: Hex;
  callData: Hex;
  callGasLimit: bigint;
  verificationGasLimit: bigint;
  preVerificationGas: bigint;
  maxFeePerGas: bigint;
  maxPriorityFeePerGas: bigint;
  paymasterAndData: Hex;
  signature: Hex;
}

/**
 * Create a user operation for mandate execution with paymaster
 *
 * @param mandate - Mandate to execute
 * @param paymasterConfig - Paymaster configuration
 * @returns User operation for bundler submission
 *
 * @example
 * ```typescript
 * const userOp = await createMandateUserOp(mandate, {
 *   paymasterAddress: '0x...',
 *   type: 'verifying',
 *   maxGasSponsorship: parseEther('0.01'),
 * });
 *
 * // Submit to bundler
 * await bundler.sendUserOperation(userOp);
 * ```
 */
export async function createMandateUserOp(
  mandate: Mandate,
  paymasterConfig: PaymasterConfig
): Promise<Partial<UserOperation>> {
  // In real implementation, this would construct full UserOperation
  return {
    sender: mandate.subscriber,
    nonce: BigInt(mandate.nonce),
    callData: '0x...' as Hex,
    paymasterAndData: encodePaymasterData(paymasterConfig),
  };
}

/**
 * Encode paymaster data
 */
function encodePaymasterData(config: PaymasterConfig): Hex {
  // In real implementation, this would encode proper paymaster data
  return `${config.paymasterAddress}000000000000000000000000` as Hex;
}

/**
 * Session key adapter for delegated mandate management
 * Allows dApps to manage mandates on behalf of users with limited permissions
 */

/**
 * Session key configuration
 */
export interface SessionKeyConfig {
  /** Session public key */
  sessionKey: Address;
  /** Allowed operations */
  permissions: {
    canSign: boolean;
    canExecute: boolean;
    canCancel: boolean;
  };
  /** Session expiration */
  expiresAt: number;
  /** Maximum amount per transaction */
  maxAmount?: bigint;
  /** Allowed token addresses */
  allowedTokens?: Address[];
}

/**
 * Create a session key for mandate operations
 *
 * @param config - Session key configuration
 * @returns Session key data for storage
 *
 * @example
 * ```typescript
 * const sessionKey = createSessionKey({
 *   sessionKey: '0x...',
 *   permissions: {
 *     canSign: true,
 *     canExecute: false,
 *     canCancel: false,
 *   },
 *   expiresAt: Date.now() / 1000 + 86400, // 24 hours
 *   maxAmount: parseEther('100'),
 *   allowedTokens: [USDC_ADDRESS],
 * });
 * ```
 */
export function createSessionKey(config: SessionKeyConfig): SessionKeyConfig {
  return config;
}

/**
 * Validate session key permissions for an operation
 */
export function validateSessionKey(
  sessionKey: SessionKeyConfig,
  operation: 'sign' | 'execute' | 'cancel',
  mandate?: Mandate
): boolean {
  // Check expiration
  if (sessionKey.expiresAt < Date.now() / 1000) {
    return false;
  }

  // Check permissions
  const canPerform = {
    sign: sessionKey.permissions.canSign,
    execute: sessionKey.permissions.canExecute,
    cancel: sessionKey.permissions.canCancel,
  }[operation];

  if (!canPerform) {
    return false;
  }

  // Check mandate-specific restrictions
  if (mandate) {
    // Check amount limit
    if (sessionKey.maxAmount && BigInt(mandate.amount) > sessionKey.maxAmount) {
      return false;
    }

    // Check allowed tokens
    if (sessionKey.allowedTokens && !sessionKey.allowedTokens.includes(mandate.token)) {
      return false;
    }
  }

  return true;
}

/**
 * DeFi protocol adapters
 */

/**
 * Aave adapter for subscription payments from lending positions
 */
export const AaveAdapter = {
  /**
   * Create mandate that pulls from Aave aToken balance
   */
  createATokenMandate(baseMandate: Mandate, aTokenAddress: Address): Mandate {
    return {
      ...baseMandate,
      token: aTokenAddress, // Use aToken instead of underlying
      metadata: JSON.stringify({
        protocol: 'aave',
        underlyingToken: baseMandate.token,
        ...JSON.parse(baseMandate.metadata ?? '{}'),
      }),
    };
  },
};

/**
 * Compound adapter for subscription payments from lending positions
 */
export const CompoundAdapter = {
  /**
   * Create mandate that pulls from Compound cToken balance
   */
  createCTokenMandate(baseMandate: Mandate, cTokenAddress: Address): Mandate {
    return {
      ...baseMandate,
      token: cTokenAddress,
      metadata: JSON.stringify({
        protocol: 'compound',
        underlyingToken: baseMandate.token,
        ...JSON.parse(baseMandate.metadata ?? '{}'),
      }),
    };
  },
};
