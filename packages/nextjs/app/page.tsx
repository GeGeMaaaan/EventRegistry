"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { describeFailure, registry } from "./registry";
import type { Address } from "viem";
import { hardhat } from "viem/chains";
import {
  useAccount,
  useConnect,
  useDisconnect,
  usePublicClient,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from "wagmi";

function Registration({ address, correctNetwork }: { address: Address; correctNetwork: boolean }) {
  const ticket = useReadContract({ ...registry, functionName: "ticketOf", args: [address] });
  const client = usePublicClient({ chainId: hardhat.id });
  const { writeContractAsync } = useWriteContract();
  const { switchChainAsync } = useSwitchChain();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [hash, setHash] = useState("");
  async function register() {
    if (!client || busy) return;
    setBusy(true);
    setHash("");
    try {
      if (!correctNetwork) {
        await switchChainAsync({ chainId: hardhat.id });
        setMessage("Локальная сеть подключена.");
        return;
      }
      setMessage("Ожидается подтверждение в кошельке…");
      const tx = await writeContractAsync({ ...registry, functionName: "register", account: address });
      setHash(tx);
      setMessage("Транзакция отправлена. Ожидается включение в блок…");
      const receipt = await client.waitForTransactionReceipt({ hash: tx });
      if (receipt.status !== "success") throw new Error("reverted");
      await ticket.refetch();
      setMessage("Транзакция подтверждена. Блок № " + receipt.blockNumber.toString() + ".");
    } catch (error) {
      setMessage(describeFailure(error));
    } finally {
      setBusy(false);
    }
  }
  const registered = ticket.data !== undefined && ticket.data > 0n;
  return (
    <>
      <small>Адрес участника</small>
      <code>{address}</code>
      <div className="status" aria-live="polite">
        {ticket.isError
          ? "Ошибка чтения реестра"
          : ticket.data === undefined
            ? "Читаем реестр…"
            : registered
              ? "Зарегистрирован · билет № " + ticket.data
              : "Вы пока не зарегистрированы"}
      </div>
      {(!correctNetwork || !registered) && (
        <button onClick={register} disabled={busy || (correctNetwork && ticket.data === undefined)}>
          {!correctNetwork ? "Переключить сеть" : "Зарегистрироваться"}
        </button>
      )}
      <p role="status">{message}</p>
      {hash && (
        <>
          <small>Хеш транзакции</small>
          <code>{hash}</code>
        </>
      )}
    </>
  );
}

export default function Page() {
  const { address, chainId } = useAccount();
  const { connectAsync, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const [problem, setProblem] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  async function connectWallet() {
    try {
      setProblem("");
      const connector = connectors.find(c => c.id === "io.metamask") ?? connectors.find(c => c.id === "injected");
      if (!connector) throw new Error("provider");
      await connectAsync({ connector });
    } catch (error) {
      setProblem(describeFailure(error));
    }
  }
  return (
    <>
      <p className="eyebrow">Практикум по блокчейну</p>
      <h1>
        Регистрация
        <br />
        на мероприятие
      </h1>
      <div className="grid">
        <section>
          <h2>Мой билет</h2>
          {address ? (
            <>
              <Registration key={address} address={address} correctNetwork={chainId === hardhat.id} />
              <button className="quiet" onClick={() => disconnect()}>
                Отключить кошелёк
              </button>
            </>
          ) : (
            <>
              <p>Подключите кошелёк, чтобы проверить свою регистрацию и получить номер участника.</p>
              <button disabled={!ready || isPending} onClick={connectWallet}>
                Подключить кошелёк
              </button>
              <p role="status">{problem}</p>
            </>
          )}
        </section>
        <aside>
          <h2>Как это работает</h2>
          <p>Один адрес получает один билет. Номер появится после подтверждения транзакции в локальной сети Hardhat.</p>
          <Link href="/status">Проверить билет по адресу →</Link>
        </aside>
      </div>
    </>
  );
}
