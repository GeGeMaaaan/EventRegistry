import Link from "next/link";
import { RegistryProviders } from "./providers";
import "./registry.css";

export const metadata = {
  title: "Реестр участников | Открытая лаборатория",
  description: "Регистрация и проверка билета участника",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <header>
          <div>
            <Link href="/" className="brand">
              Открытая лаборатория
            </Link>
            <nav aria-label="Основная навигация">
              <Link href="/">Регистрация</Link>
              <Link href="/status">Проверка билета</Link>
            </nav>
          </div>
        </header>
        <RegistryProviders>
          <main>{children}</main>
        </RegistryProviders>
      </body>
    </html>
  );
}
