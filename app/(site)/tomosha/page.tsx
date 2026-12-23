import { ArrowLeft, ExternalLink, MonitorPlay, Tv } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import PageTransition from "@/components/PageTransition";
import SecretStream from "@/components/SecretStream";
import SocialIcon from "@/components/icons/SocialIcon";
import { TELEGRAM_CHANNEL } from "@/config/social";
import { getSecretStreamUrl } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Tomosha qilish — Red Devils Uzbekistan",
  description:
    "Manchester United o'yinlarini tomosha qilish uchun telekanallar va saytlar ro'yxati.",
  robots: { index: false, follow: false },
};

// Yashirin efir havolasi bazadan o'qiladi — admin o'zgartirsa darhol ko'rinsin
export const dynamic = "force-dynamic";

const SOURCES = [
  {
    name: "Setanta Sports",
    type: "Sayt",
    url: "https://setantasports.com",
    desc: "Mintaqada APL o'yinlarini onlayn ko'rsatadigan pullik striming xizmati.",
  },
  {
    name: "MUTV",
    type: "Telekanal",
    url: "https://www.manutd.com/en/mutv",
    desc: "Klubning rasmiy telekanali: intervyular, obzorlar va yoshlar jamoasi o'yinlari.",
  },
  {
    name: "Sky Sports",
    type: "Sayt",
    url: "https://www.skysports.com/football/teams/manchester-united",
    desc: "O'yin oldi tahlillar, yangiliklar va golli lahzalar (ingliz tilida).",
  },
];

export default async function TomoshaPage() {
  const secretUrl = await getSecretStreamUrl();

  return (
    <PageTransition>
      <main className="watch">
        <div className="container">
          <Link href="/#next" className="watch__back">
            <ArrowLeft size={16} aria-hidden="true" />
            Bosh sahifaga qaytish
          </Link>

          <div className="section__head">
            <h1 className="section__title">Tomosha qilish</h1>
            <p className="section__sub">
              Manchester United o'yinlarini quyidagi telekanallar va saytlar
              orqali ko'rishingiz mumkin.
            </p>
          </div>

          <div className="watch__grid">
            {SOURCES.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="watch-card"
              >
                <div className="watch-card__head">
                  {s.type === "Telekanal" ? (
                    <Tv size={22} aria-hidden="true" />
                  ) : (
                    <MonitorPlay size={22} aria-hidden="true" />
                  )}
                  <span className={`tag${s.type === "Telekanal" ? " tag--red" : ""}`}>
                    {s.type}
                  </span>
                </div>
                <h3>{s.name}</h3>
                <p>{s.desc}</p>
                <span className="watch-card__link">
                  O'tish <ExternalLink size={14} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>

          <SecretStream url={secretUrl} />

          {TELEGRAM_CHANNEL && (
            <a
              href={TELEGRAM_CHANNEL.href}
              target="_blank"
              rel="noopener noreferrer"
              className="watch-card watch-card--channel"
            >
              <div className="watch-card__head">
                <SocialIcon network="telegram" size={22} />
                <span className="tag tag--red">Kanal</span>
              </div>
              <h3>Efir havolalari Telegram kanalda</h3>
              <p>
                O'yin kuni efir havolasi va natijalar avval kanalda e'lon qilinadi.
                Obuna bo'ling — o'tkazib yubormaysiz.
              </p>
              <span className="watch-card__link">
                {TELEGRAM_CHANNEL.handle} <ExternalLink size={14} aria-hidden="true" />
              </span>
            </a>
          )}

          <p className="note">
            Barcha havolalar tashqi saytlarga olib boradi. Translyatsiya huquqlari
            mavsumga qarab o'zgarishi mumkin.
          </p>
        </div>
      </main>
    </PageTransition>
  );
}
