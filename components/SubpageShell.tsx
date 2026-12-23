import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import PageTransition from "./PageTransition";

interface Props {
  title: string;
  sub?: string;
  /** Yuqori bo'lim (masalan "/squad"). Asosiy sahifalarda kerak emas — menyu bor. */
  backHref?: string;
  children: React.ReactNode;
}

/** Ichki sahifalar uchun umumiy qobiq: sarlavha va (kerak bo'lsa) orqaga havola. */
export default function SubpageShell({ title, sub, backHref, children }: Props) {
  return (
    <PageTransition>
      <main className="subpage">
        <div className="container">
          {backHref && (
            <Link href={backHref} className="watch__back">
              <ArrowLeft size={16} aria-hidden="true" />
              Orqaga
            </Link>
          )}

          <div className="section__head">
            <h1 className="section__title">{title}</h1>
            {sub && <p className="section__sub">{sub}</p>}
          </div>

          {children}
        </div>
      </main>
    </PageTransition>
  );
}
