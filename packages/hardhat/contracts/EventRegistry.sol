// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

/// @notice Registration for a single event. Zero denotes an unregistered address.
contract EventRegistry {
    mapping(address => uint256) public ticketOf;
    uint256 public participantCount;
    event Registered(address indexed participant, uint256 ticket);

    function register() external {
        require(ticketOf[msg.sender] == 0, "Already registered");
        uint256 ticket = ++participantCount;
        ticketOf[msg.sender] = ticket;
        emit Registered(msg.sender, ticket);
    }
}