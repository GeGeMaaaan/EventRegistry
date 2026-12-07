import { hardhat } from "viem/chains";
import deployments from "~~/contracts/deployedContracts";

export const registry = {
  address: deployments[31337].EventRegistry.address,
  abi: deployments[31337].EventRegistry.abi,
  chainId: hardhat.id,
} as const;
export function describeFailure(error: unknown) {
  const reason = error instanceof Error ? error.message : String(error);
  if (/denied|reject|4001/i.test(reason)) return "Действие отменено в кошельке.";
  if (/provider not found|connector not found|^provider$/i.test(reason))
    return "Кошелёк недоступен. Откройте страницу в браузере с MetaMask.";
  if (/already registered/i.test(reason)) return "Этот адрес уже зарегистрирован.";
  const details = (reason.match(/^Details: (.+)$/im)?.[1] ?? reason.split("\n")[0]).slice(0, 350);
  return "Ошибка операции: " + details;
}
