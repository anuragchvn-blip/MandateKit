// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MandateRegistry
 * @notice Core contract for managing EIP-712 signed recurring payment mandates
 * @dev Implements pull-based payment system with cadence enforcement
 */
contract MandateRegistry is EIP712, ReentrancyGuard, Ownable {
    using SafeERC20 for IERC20;
    using ECDSA for bytes32;

    // Cadence interval types
    enum CadenceInterval {
        DAILY,      // 0
        WEEKLY,     // 1
        MONTHLY,    // 2
        YEARLY,     // 3
        CUSTOM      // 4
    }

    // Mandate structure matching TypeScript SDK
    struct Mandate {
        address subscriber;
        address token;
        uint256 amount;
        CadenceInterval cadenceInterval;
        uint256 cadenceCount;
        address recipient;
        uint256 validAfter;
        uint256 validBefore;
        uint256 nonce;
        uint256 maxPayments;
        string metadata;
    }

    // Mandate state tracking
    struct MandateState {
        bool isActive;
        uint256 executionCount;
        uint256 lastExecutionTime;
        bytes32 mandateHash;
    }

    // EIP-712 type hash
    bytes32 public constant MANDATE_TYPEHASH = keccak256(
        "Mandate(address subscriber,address token,uint256 amount,uint8 cadenceInterval,uint256 cadenceCount,address recipient,uint256 validAfter,uint256 validBefore,uint256 nonce,uint256 maxPayments,string metadata)"
    );

    // State variables
    mapping(bytes32 => MandateState) public mandates;
    mapping(address => mapping(uint256 => bool)) public usedNonces;
    mapping(address => uint256) public subscriberNonces;

    // Relayer management
    mapping(address => bool) public authorizedRelayers;
    
    // Fee configuration (in basis points, 10000 = 100%)
    uint256 public relayerFeeBps = 50; // 0.5% default
    uint256 public constant MAX_RELAYER_FEE_BPS = 500; // 5% max
    
    address public feeCollector;

    // Events
    event MandateRegistered(
        bytes32 indexed mandateId,
        address indexed subscriber,
        address indexed recipient,
        address token,
        uint256 amount
    );

    event PaymentExecuted(
        bytes32 indexed mandateId,
        uint256 executionCount,
        uint256 amount,
        address indexed executor,
        uint256 relayerFee
    );

    event MandateCancelled(
        bytes32 indexed mandateId,
        address indexed subscriber
    );

    event RelayerAuthorized(address indexed relayer, bool authorized);
    event RelayerFeeUpdated(uint256 newFeeBps);
    event FeeCollectorUpdated(address indexed newFeeCollector);

    // Errors
    error InvalidSignature();
    error MandateExpired();
    error MandateNotYetValid();
    error NonceAlreadyUsed();
    error CadenceViolation();
    error MaxPaymentsReached();
    error MandateNotActive();
    error InsufficientBalance();
    error InsufficientAllowance();
    error InvalidFeePercentage();
    error UnauthorizedRelayer();
    error InvalidMandateData();

    constructor(address _feeCollector) EIP712("MandateRegistry", "1") Ownable(msg.sender) {
        require(_feeCollector != address(0), "Invalid fee collector");
        feeCollector = _feeCollector;
    }

    /**
     * @notice Register and activate a mandate
     * @param mandate The mandate details
     * @param signature EIP-712 signature from subscriber
     * @return mandateId Unique identifier for the mandate
     */
    function registerMandate(
        Mandate calldata mandate,
        bytes calldata signature
    ) external returns (bytes32 mandateId) {
        // Generate mandate hash
        mandateId = _hashMandate(mandate);

        // Verify mandate not already registered
        if (mandates[mandateId].isActive) revert InvalidMandateData();

        // Verify signature
        if (!_verifySignature(mandate, signature)) revert InvalidSignature();

        // Verify nonce not used
        if (usedNonces[mandate.subscriber][mandate.nonce]) revert NonceAlreadyUsed();

        // Verify time validity
        if (block.timestamp < mandate.validAfter) revert MandateNotYetValid();
        if (block.timestamp >= mandate.validBefore) revert MandateExpired();

        // Verify token approval
        IERC20 token = IERC20(mandate.token);
        if (token.allowance(mandate.subscriber, address(this)) < mandate.amount) {
            revert InsufficientAllowance();
        }

        // Mark nonce as used
        usedNonces[mandate.subscriber][mandate.nonce] = true;

        // Store mandate state
        mandates[mandateId] = MandateState({
            isActive: true,
            executionCount: 0,
            lastExecutionTime: 0,
            mandateHash: mandateId
        });

        emit MandateRegistered(
            mandateId,
            mandate.subscriber,
            mandate.recipient,
            mandate.token,
            mandate.amount
        );

        return mandateId;
    }

    /**
     * @notice Execute a pull payment for a registered mandate
     * @param mandate The mandate to execute
     * @param signature Original signature for verification
     * @return success Whether the payment was successful
     */
    function executePullPayment(
        Mandate calldata mandate,
        bytes calldata signature
    ) external nonReentrant returns (bool success) {
        bytes32 mandateId = _hashMandate(mandate);
        MandateState storage state = mandates[mandateId];

        // Verify mandate is active
        if (!state.isActive) revert MandateNotActive();

        // Verify signature
        if (!_verifySignature(mandate, signature)) revert InvalidSignature();

        // Verify time validity
        if (block.timestamp < mandate.validAfter) revert MandateNotYetValid();
        if (block.timestamp >= mandate.validBefore) revert MandateExpired();

        // Verify cadence timing
        if (state.lastExecutionTime > 0) {
            uint256 requiredInterval = _getCadenceSeconds(
                mandate.cadenceInterval,
                mandate.cadenceCount
            );
            if (block.timestamp < state.lastExecutionTime + requiredInterval) {
                revert CadenceViolation();
            }
        }

        // Verify max payments not reached
        if (mandate.maxPayments > 0 && state.executionCount >= mandate.maxPayments) {
            revert MaxPaymentsReached();
        }

        // CHECKS: Verify token balance and allowance BEFORE state changes
        IERC20 token = IERC20(mandate.token);

        // Check balance
        if (token.balanceOf(mandate.subscriber) < mandate.amount) {
            revert InsufficientBalance();
        }

        // Check allowance
        if (token.allowance(mandate.subscriber, address(this)) < mandate.amount) {
            revert InsufficientAllowance();
        }

        // Calculate relayer fee
        uint256 relayerFee = 0;
        if (relayerFeeBps > 0 && authorizedRelayers[msg.sender]) {
            relayerFee = (mandate.amount * relayerFeeBps) / 10000;
        }

        uint256 recipientAmount = mandate.amount - relayerFee;

        // EFFECTS: Update state BEFORE external calls (Checks-Effects-Interactions pattern)
        state.executionCount++;
        state.lastExecutionTime = block.timestamp;

        // Auto-deactivate if max payments reached
        if (mandate.maxPayments > 0 && state.executionCount >= mandate.maxPayments) {
            state.isActive = false;
        }

        // INTERACTIONS: External calls LAST to prevent reentrancy
        token.safeTransferFrom(mandate.subscriber, mandate.recipient, recipientAmount);
        
        if (relayerFee > 0) {
            token.safeTransferFrom(mandate.subscriber, feeCollector, relayerFee);
        }

        emit PaymentExecuted(
            mandateId,
            state.executionCount,
            mandate.amount,
            msg.sender,
            relayerFee
        );

        return true;
    }

    /**
     * @notice Cancel an active mandate (DEPRECATED - use cancelMandateWithProof)
     * @dev This function is disabled for security. Always use cancelMandateWithProof.
     */
    function cancelMandate(bytes32 /* mandateId */) external pure {
        // Security fix: This function is disabled to prevent unauthorized cancellations
        // Use cancelMandateWithProof instead which requires signature verification
        revert("Use cancelMandateWithProof for secure cancellation");
    }

    /**
     * @notice Cancel mandate with full mandate data for verification
     * @param mandate The mandate to cancel
     * @param signature Original signature for verification
     */
    function cancelMandateWithProof(
        Mandate calldata mandate,
        bytes calldata signature
    ) external {
        bytes32 mandateId = _hashMandate(mandate);
        MandateState storage state = mandates[mandateId];
        
        if (!state.isActive) revert MandateNotActive();
        
        // Verify signature to confirm mandate ownership
        if (!_verifySignature(mandate, signature)) revert InvalidSignature();
        
        // Only subscriber can cancel
        if (msg.sender != mandate.subscriber) revert UnauthorizedRelayer();
        
        state.isActive = false;

        emit MandateCancelled(mandateId, mandate.subscriber);
    }

    /**
     * @notice Get mandate information
     * @param mandateId The mandate ID to query
     * @return isActive Whether mandate is active
     * @return executionCount Number of times executed
     * @return lastExecutionTime Timestamp of last execution
     */
    function getMandateInfo(bytes32 mandateId)
        external
        view
        returns (
            bool isActive,
            uint256 executionCount,
            uint256 lastExecutionTime
        )
    {
        MandateState memory state = mandates[mandateId];
        return (state.isActive, state.executionCount, state.lastExecutionTime);
    }

    /**
     * @notice Check if a nonce has been used
     * @param subscriber The subscriber address
     * @param nonce The nonce to check
     * @return used Whether the nonce has been used
     */
    function isNonceUsed(address subscriber, uint256 nonce)
        external
        view
        returns (bool used)
    {
        return usedNonces[subscriber][nonce];
    }

    /**
     * @notice Get current nonce for a subscriber
     * @param subscriber The subscriber address
     * @return nonce Current nonce value
     */
    function getCurrentNonce(address subscriber)
        external
        view
        returns (uint256 nonce)
    {
        return subscriberNonces[subscriber];
    }

    /**
     * @notice Authorize or deauthorize a relayer
     * @param relayer The relayer address
     * @param authorized Whether to authorize or deauthorize
     */
    function setRelayerAuthorization(address relayer, bool authorized)
        external
        onlyOwner
    {
        authorizedRelayers[relayer] = authorized;
        emit RelayerAuthorized(relayer, authorized);
    }

    /**
     * @notice Update relayer fee percentage
     * @param newFeeBps New fee in basis points (100 = 1%)
     */
    function setRelayerFee(uint256 newFeeBps) external onlyOwner {
        if (newFeeBps > MAX_RELAYER_FEE_BPS) revert InvalidFeePercentage();
        relayerFeeBps = newFeeBps;
        emit RelayerFeeUpdated(newFeeBps);
    }

    /**
     * @notice Update fee collector address
     * @param newFeeCollector New fee collector address
     */
    function setFeeCollector(address newFeeCollector) external onlyOwner {
        feeCollector = newFeeCollector;
        emit FeeCollectorUpdated(newFeeCollector);
    }

    /**
     * @dev Hash mandate for EIP-712 signing
     */
    function _hashMandate(Mandate calldata mandate)
        internal
        pure
        returns (bytes32)
    {
        return keccak256(
            abi.encode(
                MANDATE_TYPEHASH,
                mandate.subscriber,
                mandate.token,
                mandate.amount,
                mandate.cadenceInterval,
                mandate.cadenceCount,
                mandate.recipient,
                mandate.validAfter,
                mandate.validBefore,
                mandate.nonce,
                mandate.maxPayments,
                keccak256(bytes(mandate.metadata))
            )
        );
    }

    /**
     * @dev Verify EIP-712 signature
     */
    function _verifySignature(
        Mandate calldata mandate,
        bytes calldata signature
    ) internal view returns (bool) {
        bytes32 structHash = _hashMandate(mandate);
        bytes32 digest = _hashTypedDataV4(structHash);
        address signer = digest.recover(signature);
        return signer == mandate.subscriber;
    }

    /**
     * @dev Convert cadence to seconds
     */
    function _getCadenceSeconds(
        CadenceInterval interval,
        uint256 count
    ) internal pure returns (uint256) {
        uint256 baseSeconds;
        
        if (interval == CadenceInterval.DAILY) {
            baseSeconds = 1 days;
        } else if (interval == CadenceInterval.WEEKLY) {
            baseSeconds = 7 days;
        } else if (interval == CadenceInterval.MONTHLY) {
            baseSeconds = 30 days;
        } else if (interval == CadenceInterval.YEARLY) {
            baseSeconds = 365 days;
        } else {
            baseSeconds = 1; // Custom interval in seconds
        }
        
        return baseSeconds * count;
    }
}
