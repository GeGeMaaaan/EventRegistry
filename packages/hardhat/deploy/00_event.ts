import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(async env => {
  await env.deploy("EventRegistry", { account: env.namedAccounts.deployer, artifact: artifacts.EventRegistry });
}, { tags: ["EventRegistry"] });