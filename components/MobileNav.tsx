"use client";

import { LayoutGrid, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

import { FANCLUB, isActivePath, MAIN_NAV, MORE_NAV, TAB_NAV } from "@/config/nav";

/** Pastki panelda yo'q bo'limlar «Yana» oynasida chiqadi */
const SHEET = [
  ...MAIN_NAV.filter((l) => !TAB_NAV.some((t) => t.href === l.href)),
  ...MORE_NAV,
  FANCLUB,
];

/** Telefon va planshet uchun pastki panel va «Yana» oynasi. */
export default function MobileNav() {
  const pathname = usePathname();
  // <dialog> fokusni ushlab turadi va Escape bilan o'zi yopiladi
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();
  const inSheet = SHEET.some((l) => isActivePath(pathname, l.href));

  return (
    <>
      <nav className="tabbar" aria-label="Pastki menyu">
        {TAB_NAV.map(({ href, label, Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={21} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          className={inSheet ? "is-active" : undefined}
          aria-haspopup="dialog"
          onClick={() => sheet.current?.showModal()}
        >
          <LayoutGrid size={21} aria-hidden="true" />
          Yana
        </button>
      </nav>

      <dialog
        ref={sheet}
        className="sheet"
        aria-label="Barcha bo'limlar"
        // Fon (backdrop) bosilganda hodisa dialog'ning o'ziga keladi
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="sheet__body">
          <div className="sheet__head">
            <b>Barcha bo&apos;limlar</b>
            <button type="button" onClick={close} aria-label="Yopish">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="sheet__grid">
            {SHEET.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                className={isActivePath(pathname, href) ? "is-active" : undefined}
                onClick={close}
              >
                <Icon size={19} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
