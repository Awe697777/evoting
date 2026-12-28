// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ISemaphoreVerifier {
    function verifyProof(
        uint256 merkleTreeDepth,
        uint256 merkleTreeRoot,
        uint256 nullifier,
        uint256 message,
        uint256 scope,
        uint256[8] calldata points
    ) external view returns (bool);
}

/// @notice Stores election config, nullifiers, and ballot commitments.
/// Never stores voter identity or decryptable ballot data.
contract BallotCommitment {
    struct Election {
        uint256 merkleRoot;
        uint64 startTime;
        uint64 endTime;
        uint64 ballotCount;
        bytes32 resultHash;
        bool finalized;
        bool exists;
    }

    ISemaphoreVerifier public immutable semaphoreVerifier;
    mapping(uint256 => Election) public elections;
    // electionId => nullifier => used
    mapping(uint256 => mapping(uint256 => bool)) public nullifierUsed;
    mapping(uint256 => bytes32[]) private _commitments;

    event ElectionRegistered(
        uint256 indexed electionId,
        uint256 merkleRoot,
        uint64 startTime,
        uint64 endTime
    );
    event BallotCommitted(uint256 indexed electionId, uint256 nullifier, bytes32 commitment);
    event ElectionFinalized(uint256 indexed electionId, bytes32 resultHash);

    constructor(ISemaphoreVerifier _verifier) {
        semaphoreVerifier = _verifier;
    }

    function registerElection(
        uint256 electionId,
        uint256 merkleRoot,
        uint64 startTime,
        uint64 endTime
    ) external {
        require(!elections[electionId].exists, "exists");
        require(endTime > startTime, "window");
        elections[electionId] = Election({
            merkleRoot: merkleRoot,
            startTime: startTime,
            endTime: endTime,
            ballotCount: 0,
            resultHash: bytes32(0),
            finalized: false,
            exists: true
        });
        emit ElectionRegistered(electionId, merkleRoot, startTime, endTime);
    }

    /// @notice Verifies a Semaphore v4 proof and records the commitment.
    /// @param electionId election scope (public signal: scope)
    /// @param merkleTreeDepth tree depth
    /// @param merkleTreeRoot eligibility root (must match election root)
    /// @param nullifier one-person-one-vote nullifier (public)
    /// @param commitment ballot commitment/ciphertext hash (public signal: message)
    /// @param points Groth16 proof points
    function commit(
        uint256 electionId,
        uint256 merkleTreeDepth,
        uint256 merkleTreeRoot,
        uint256 nullifier,
        bytes32 commitment,
        uint256[8] calldata points
    ) external {
        Election storage e = elections[electionId];
        require(e.exists, "unknown election");
        require(!e.finalized, "finalized");
        require(block.timestamp >= e.startTime && block.timestamp <= e.endTime, "window");
        require(merkleTreeRoot == e.merkleRoot, "root mismatch");
        require(!nullifierUsed[electionId][nullifier], "nullifier used");

        // Semaphore v4: message = signal (commitment), scope = electionId.
        // Signal is the commitment, never the candidate/plaintext.
        require(
            semaphoreVerifier.verifyProof(
                merkleTreeDepth,
                merkleTreeRoot,
                nullifier,
                uint256(commitment),
                electionId,
                points
            ),
            "bad proof"
        );

        nullifierUsed[electionId][nullifier] = true;
        _commitments[electionId].push(commitment);
        e.ballotCount += 1;
        emit BallotCommitted(electionId, nullifier, commitment);
    }

    function commitmentCount(uint256 electionId) external view returns (uint256) {
        return _commitments[electionId].length;
    }

    function finalize(uint256 electionId, bytes32 resultHash, bytes calldata /* tallyProof */) external {
        Election storage e = elections[electionId];
        require(e.exists, "unknown election");
        require(!e.finalized, "finalized");
        require(block.timestamp > e.endTime, "not ended");
        // Wire real tally proof verification (MACI-style) before production.
        e.resultHash = resultHash;
        e.finalized = true;
        emit ElectionFinalized(electionId, resultHash);
    }
}
