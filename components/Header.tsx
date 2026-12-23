"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { FANCLUB, isActivePath, MAIN_NAV, MORE_NAV } from "@/config/nav";

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const more = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // «Yana» ro'yxati: tashqariga bosilganda va Escape bilan yopiladi
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!more.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      more.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const linkClass = (href: string) =>
    `nav__link${isActivePath(pathname, href) ? " is-active" : ""}`;
  const current = (href: string) => (isActivePath(pathname, href) ? "page" : undefined);
  const moreActive = MORE_NAV.some((l) => isActivePath(pathname, l.href));

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}`}>
      <div className="container header__inner">
        <Link href="/" className="logo">
          <Image
            src="/assets/crest.svg"
            alt="Red Devils Uzbekistan emblemasi"
            width={44}
            height={44}
            className="logo__img"
            style={{ height: "auto" }}
            priority
          />
          <span className="logo__text">
            <strong>RED DEVILS</strong>
            <small>Uzbekistan</small>
          </span>
        </Link>

        <nav className="nav" aria-label="Asosiy menyu">
          {MAIN_NAV.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)} aria-current={current(l.href)}>
              {l.label}
            </Link>
          ))}

          <div className="nav__more" ref={more}>
            <button
              type="button"
              className={`nav__link nav__more-btn${moreActive ? " is-active" : ""}`}
              aria-expanded={open}
              aria-controls="nav-more"
              onClick={() => setOpen((v) => !v)}
            >
              Yana
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            {open && (
              <div className="nav__menu" id="nav-more">
                {MORE_NAV.map(({ href, label, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={isActivePath(pathname, href) ? "is-active" : undefined}
                    aria-current={current(href)}
                    onClick={() => setOpen(false)}
                  >
                    <Icon size={17} aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href={FANCLUB.href} className="nav__link nav__link--cta" aria-current={current(FANCLUB.href)}>
            {FANCLUB.label}
          </Link>
        </nav>
      </div>
    </header>
  );
}
