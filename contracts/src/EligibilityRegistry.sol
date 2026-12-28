// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Stores eligibility commitments (e.g. Merkle roots / accumulator roots), never identities.
contract EligibilityRegistry {
    mapping(bytes32 => bytes32) public eligibilityRootByElection;
    mapping(bytes32 => address) public adminByElection;

    event EligibilityRootSet(bytes32 indexed electionId, bytes32 root);

    function setRoot(bytes32 electionId, bytes32 root) external {
        address admin = adminByElection[electionId];
        if (admin == address(0)) {
            adminByElection[electionId] = msg.sender;
        } else {
            require(admin == msg.sender, "admin");
        }
        eligibilityRootByElection[electionId] = root;
        emit EligibilityRootSet(electionId, root);
    }
}
