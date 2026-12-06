import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
async function fixture() {
  const [alice, bob] = await ethers.getSigners();
  const registry = await ethers.deployContract("EventRegistry");
  return { registry, alice, bob };
}
describe("EventRegistry", () => {
  it("assigns consecutive tickets and preserves each address's status", async () => {
    const { registry, alice, bob } = await networkHelpers.loadFixture(fixture);
    expect(await registry.ticketOf(alice.address)).to.equal(0n);
    await registry.register();
    expect(await registry.ticketOf(bob.address)).to.equal(0n);
    const bobRegistry = await ethers.getContractAt(["function register()"], await registry.getAddress(), bob);
    await bobRegistry.register();
    expect(await registry.ticketOf(alice.address)).to.equal(1n);
    expect(await registry.ticketOf(bob.address)).to.equal(2n);
    expect(await registry.participantCount()).to.equal(2n);
  });
  it("emits Registered with the sender and assigned ticket", async () => {
    const { registry, alice } = await networkHelpers.loadFixture(fixture);
    await expect(registry.register()).to.emit(registry, "Registered").withArgs(alice.address, 1n);
  });
  it("rejects a duplicate without changing the ticket or the count", async () => {
    const { registry, alice } = await networkHelpers.loadFixture(fixture);
    await registry.register();
    await expect(registry.register()).to.be.revertedWith("Already registered");
    expect(await registry.ticketOf(alice.address)).to.equal(1n);
    expect(await registry.participantCount()).to.equal(1n);
  });
});