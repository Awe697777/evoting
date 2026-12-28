// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Verifies/publishes finalized tally result metadata. Proof verification is wired separately.
contract ResultVerifier {
    event ResultVerified(uint256 indexed electionId, bytes32 resultHash, bool ok);

    function verify(uint256 electionId, bytes32 resultHash, bytes calldata /* proof */) external returns (bool ok) {
        // Wire Groth16/Plonk tally verifier before production.
        ok = resultHash != bytes32(0);
        emit ResultVerified(electionId, resultHash, ok);
    }
}
