// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Registers elections and lifecycle metadata. No voter identities or ballot contents.
contract ElectionRegistry {
    struct Election {
        address admin;
        bytes32 metadataHash;
        uint64 opensAt;
        uint64 closesAt;
        bool finalized;
    }

    mapping(bytes32 => Election) public elections;

    event ElectionRegistered(bytes32 indexed electionId, address indexed admin, bytes32 metadataHash);
    event ElectionFinalized(bytes32 indexed electionId);

    function register(
        bytes32 electionId,
        bytes32 metadataHash,
        uint64 opensAt,
        uint64 closesAt
    ) external {
        require(elections[electionId].admin == address(0), "exists");
        require(closesAt > opensAt, "window");
        elections[electionId] = Election(msg.sender, metadataHash, opensAt, closesAt, false);
        emit ElectionRegistered(electionId, msg.sender, metadataHash);
    }

    function finalize(bytes32 electionId) external {
        Election storage e = elections[electionId];
        require(e.admin == msg.sender, "admin");
        require(!e.finalized, "finalized");
        e.finalized = true;
        emit ElectionFinalized(electionId);
    }
}
