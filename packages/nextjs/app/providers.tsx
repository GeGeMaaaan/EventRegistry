"use client";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { hardhat } from "viem/chains";
import { WagmiProvider, createConfig, http } from "wagmi";
import { injected } from "wagmi";

const config = createConfig({
  chains: [hardhat],
  connectors: [injected()],
  ssr: true,
  transports: { [hardhat.id]: http("http://127.0.0.1:8545") },
});
export function RegistryProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
