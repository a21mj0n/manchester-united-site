import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { TAPS_URL } from "@/config/donate";
import { FANCLUB, MAIN_NAV, MORE_NAV } from "@/config/nav";
import { SOCIAL_LINKS } from "@/config/social";
import SocialIcon from "./icons/SocialIcon";

const LINKS = [...MAIN_NAV, ...MORE_NAV, FANCLUB];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Image
            src="/assets/crest.svg"
            alt=""
            width={52}
            height={52}
            className="footer__crest"
            style={{ height: "auto" }}
          />
          <div>
            <strong>RED DEVILS UZBEKISTAN</strong>
            <p>O&apos;zbekistondagi Manchester United muxlislari jamoasi</p>
          </div>
        </div>

        <nav className="footer__nav" aria-label="Sayt bo'limlari">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="footer__social">
          <a
            href={TAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="footer__donate"
            title="Taps orqali donat"
          >
            <Heart size={15} aria-hidden="true" />
            Donat
          </a>
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.key}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              title={`${s.label} — ${s.handle}`}
            >
              <SocialIcon network={s.key} size={18} />
            </a>
          ))}
        </div>
      </div>

      <div className="container footer__bottom">
        <p>
          © {new Date().getFullYear()} Red Devils Uzbekistan — muxlislar tomonidan
          yaratilgan.
        </p>
        <p className="footer__disc">
          Bu <b>rasmiy bo&apos;lmagan</b> muxlislar sayti. Manchester United FC bilan
          bog&apos;liq emas va klub nomidan ish ko&apos;rmaydi. Rasmiy sayt:{" "}
          <a href="https://www.manutd.com" target="_blank" rel="noopener noreferrer">
            manutd.com
          </a>
          . Statistika va o&apos;yin jadvali tashqi ochiq manbalardan olinadi.
        </p>
      </div>
    </footer>
  );
}
