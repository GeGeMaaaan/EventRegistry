"use client";
import { type FormEvent, useState } from "react";
import { registry } from "../registry";
import { type Address, isAddress } from "viem";
import { useReadContract } from "wagmi";

export default function Status() {
  const [input, setInput] = useState("");
  const [address, setAddress] = useState<Address>();
  const [invalid, setInvalid] = useState(false);
  const ticket = useReadContract({
    ...registry,
    functionName: "ticketOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });
  const count = useReadContract({ ...registry, functionName: "participantCount", query: { refetchInterval: 4000 } });
  function check(e: FormEvent) {
    e.preventDefault();
    const value = input.trim();
    if (!isAddress(value)) {
      setInvalid(true);
      setAddress(undefined);
      return;
    }
    setInvalid(false);
    if (value === address) void ticket.refetch();
    else setAddress(value);
  }
  return (
    <>
      <p className="eyebrow">Реестр мероприятия</p>
      <h1>Проверка билета</h1>
      <div className="grid">
        <section>
          <h2>Найти участника</h2>
          <form onSubmit={check}>
            <label htmlFor="wallet">Адрес кошелька Ethereum</label>
            <input
              id="wallet"
              placeholder="0x…"
              value={input}
              onChange={e => {
                setInput(e.target.value);
                setAddress(undefined);
                setInvalid(false);
              }}
            />
            <button>Проверить</button>
          </form>
          <div aria-live="polite">
            {invalid && <p>Введите адрес из 40 шестнадцатеричных символов после 0x.</p>}
            {address && (
              <div className="status">
                {ticket.isError
                  ? "Ошибка чтения реестра"
                  : ticket.isFetching
                    ? "Проверяем…"
                    : ticket.data === 0n
                      ? "Адрес не зарегистрирован"
                      : ticket.data !== undefined
                        ? "Зарегистрирован · билет № " + ticket.data
                        : "Читаем реестр…"}
              </div>
            )}
          </div>
        </section>
        <aside>
          <small>Всего участников</small>
          <strong>{count.isError ? "Ошибка связи" : (count.data?.toString() ?? "…")}</strong>
          <p>Сведения поступают из контракта EventRegistry в сети Hardhat.</p>
        </aside>
      </div>
    </>
  );
}
