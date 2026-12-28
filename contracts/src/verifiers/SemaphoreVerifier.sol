// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Placeholder. Replace with the real Semaphore v4 verifier before the Amoy spike.
/// Source of truth:
///   cp node_modules/@semaphore-protocol/contracts/contracts/base/SemaphoreVerifier.sol contracts/src/verifiers/SemaphoreVerifier.sol
/// The embedded verifying key is circuit-version-specific; do not hand-edit.
contract SemaphoreVerifier {
    // Semaphore v4-shaped signature (matches @semaphore-protocol/contracts verifier).
    function verifyProof(
        uint256 /* merkleTreeDepth */,
        uint256 /* merkleTreeRoot */,
        uint256 /* nullifier */,
        uint256 /* message */,
        uint256 /* scope */,
        uint256[8] calldata /* points */
    ) external pure returns (bool) {
        revert("SemaphoreVerifier not installed: copy from @semaphore-protocol/contracts");
    }
}
