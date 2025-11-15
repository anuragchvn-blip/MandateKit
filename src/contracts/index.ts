/**
 * Contract bindings and ABIs for MandateKit
 * @module contracts
 */

import type { Address, Hex } from 'viem';

/**
 * Mandate Registry Contract ABI
 * Core contract for managing mandate registrations and executions
 */
export const MANDATE_REGISTRY_ABI = [
  {
    inputs: [
      {
        name: 'mandate',
        type: 'tuple',
        components: [
          { name: 'subscriber', type: 'address' },
          { name: 'token', type: 'address' },
          { name: 'amount', type: 'uint256' },
          { name: 'cadenceInterval', type: 'uint8' },
          { name: 'cadenceCount', type: 'uint256' },
          { name: 'recipient', type: 'address' },
          { name: 'validAfter', type: 'uint256' },
          { name: 'validBefore', type: 'uint256' },
          { name: 'nonce', type: 'uint256' },
          { name: 'maxPayments', type: 'uint256' },
          { name: 'metadata', type: 'string' },
        ],
      },
      { name: 'signature', type: 'bytes' },
    ],
    name: 'registerMandate',
    outputs: [{ name: 'mandateId', type: 'bytes32' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      {
        name: 'mandate',
        type: 'tuple',
        components: [
          { name: 'subscriber', type: 'address' },
          { name: 'token', type: 'address' },
          { name: 'amount', type: 'uint256' },
          { name: 'cadenceInterval', type: 'uint8' },
          { name: 'cadenceCount', type: 'uint256' },
          { name: 'recipient', type: 'address' },
          { name: 'validAfter', type: 'uint256' },
          { name: 'validBefore', type: 'uint256' },
          { name: 'nonce', type: 'uint256' },
          { name: 'maxPayments', type: 'uint256' },
          { name: 'metadata', type: 'string' },
        ],
      },
      { name: 'signature', type: 'bytes' },
    ],
    name: 'executePullPayment',
    outputs: [{ name: 'success', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'mandateId', type: 'bytes32' }],
    name: 'getMandateInfo',
    outputs: [
      { name: 'isActive', type: 'bool' },
      { name: 'executionCount', type: 'uint256' },
      { name: 'lastExecutionTime', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'mandateId', type: 'bytes32' }],
    name: 'cancelMandate',
    outputs: [],
    stateMutability: 'pure',
    type: 'function',
  },
  {
    inputs: [
      {
        name: 'mandate',
        type: 'tuple',
        components: [
          { name: 'subscriber', type: 'address' },
          { name: 'token', type: 'address' },
          { name: 'amount', type: 'uint256' },
          { name: 'cadenceInterval', type: 'uint8' },
          { name: 'cadenceCount', type: 'uint256' },
          { name: 'recipient', type: 'address' },
          { name: 'validAfter', type: 'uint256' },
          { name: 'validBefore', type: 'uint256' },
          { name: 'nonce', type: 'uint256' },
          { name: 'maxPayments', type: 'uint256' },
          { name: 'metadata', type: 'string' },
        ],
      },
      { name: 'signature', type: 'bytes' },
    ],
    name: 'cancelMandateWithProof',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'subscriber', type: 'address' }],
    name: 'getCurrentNonce',
    outputs: [{ name: 'nonce', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'subscriber', type: 'address' },
      { name: 'nonce', type: 'uint256' },
    ],
    name: 'isNonceUsed',
    outputs: [{ name: 'used', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'mandateId', type: 'bytes32' },
      { indexed: true, name: 'subscriber', type: 'address' },
      { indexed: false, name: 'recipient', type: 'address' },
      { indexed: false, name: 'token', type: 'address' },
      { indexed: false, name: 'amount', type: 'uint256' },
    ],
    name: 'MandateRegistered',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'mandateId', type: 'bytes32' },
      { indexed: false, name: 'executionCount', type: 'uint256' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: true, name: 'executor', type: 'address' },
    ],
    name: 'PaymentExecuted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'mandateId', type: 'bytes32' },
      { indexed: true, name: 'subscriber', type: 'address' },
    ],
    name: 'MandateCancelled',
    type: 'event',
  },
  {
    inputs: [],
    name: 'InvalidSignature',
    type: 'error',
  },
  {
    inputs: [],
    name: 'MandateExpired',
    type: 'error',
  },
  {
    inputs: [],
    name: 'MandateNotYetValid',
    type: 'error',
  },
  {
    inputs: [],
    name: 'NonceAlreadyUsed',
    type: 'error',
  },
  {
    inputs: [],
    name: 'CadenceViolation',
    type: 'error',
  },
  {
    inputs: [],
    name: 'MaxPaymentsReached',
    type: 'error',
  },
  {
    inputs: [],
    name: 'MandateNotActive',
    type: 'error',
  },
  {
    inputs: [],
    name: 'InsufficientBalance',
    type: 'error',
  },
  {
    inputs: [],
    name: 'InsufficientAllowance',
    type: 'error',
  },
  {
    inputs: [],
    name: 'InvalidFeePercentage',
    type: 'error',
  },
  {
    inputs: [],
    name: 'UnauthorizedRelayer',
    type: 'error',
  },
  {
    inputs: [],
    name: 'InvalidMandateData',
    type: 'error',
  },
] as const;

/**
 * ERC-20 Token ABI (minimal subset for mandate operations)
 */
export const ERC20_ABI = [
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'owner', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ name: 'remaining', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ name: 'success', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: 'decimals', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'symbol',
    outputs: [{ name: 'symbol', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

/**
 * Contract deployment bytecode (placeholder - would be actual compiled bytecode)
 */
export const MANDATE_REGISTRY_BYTECODE = '0x...' as Hex;

/**
 * Contract helper types
 */
export interface MandateInfo {
  isActive: boolean;
  executionCount: bigint;
  lastExecutionTime: bigint;
}

export interface TokenInfo {
  address: Address;
  decimals: number;
  symbol: string;
  balance: bigint;
  allowance: bigint;
}

/**
 * Event types for type-safe event handling
 */
export interface MandateRegisteredEvent {
  mandateId: Hex;
  subscriber: Address;
  recipient: Address;
  token: Address;
  amount: bigint;
}

export interface PaymentExecutedEvent {
  mandateId: Hex;
  executionCount: bigint;
  amount: bigint;
  executor: Address;
}

export interface MandateCancelledEvent {
  mandateId: Hex;
  subscriber: Address;
}

/**
 * Contract addresses for common networks
 */
export const CONTRACT_ADDRESSES: Record<number, { registry: Address }> = {
  1: { registry: '0x0000000000000000000000000000000000000000' as Address }, // Mainnet
  5: { registry: '0x0000000000000000000000000000000000000000' as Address }, // Goerli
  11155111: { registry: '0x0000000000000000000000000000000000000000' as Address }, // Sepolia
  137: { registry: '0xd9145CCE52D386f254917e481eB44e9943F39138' as Address }, // Polygon
  42161: { registry: '0x0000000000000000000000000000000000000000' as Address }, // Arbitrum
  10: { registry: '0x0000000000000000000000000000000000000000' as Address }, // Optimism
  8453: { registry: '0x0000000000000000000000000000000000000000' as Address }, // Base
};

/**
 * Get contract address for a given chain ID
 * @param chainId - Chain ID
 * @returns Contract address or undefined if not deployed
 */
export function getRegistryAddress(chainId: number): Address | undefined {
  return CONTRACT_ADDRESSES[chainId]?.registry;
}

/**
 * Check if MandateKit is deployed on a given chain
 * @param chainId - Chain ID to check
 * @returns True if deployed
 */
export function isDeployedOnChain(chainId: number): boolean {
  const address = getRegistryAddress(chainId);
  return address !== undefined && address !== '0x0000000000000000000000000000000000000000';
}
