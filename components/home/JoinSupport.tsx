import { Heart, UserPlus } from "lucide-react";
import Link from "next/link";

import { TAPS_AMOUNTS, TAPS_URL } from "@/config/donate";
import { currentMonthUz, formatSum, getDonateSettings } from "@/lib/donate";

/** Bosh sahifa oxiri: fan-klubga chaqiriq va saytni qo'llab-quvvatlash. */
export default async function JoinSupport() {
  const s = await getDonateSettings();
  const percent = s.goal > 0 ? Math.min(100, Math.round((s.collected / s.goal) * 100)) : null;

  return (
    <section className="section" aria-label="Fan-klub va qo'llab-quvvatlash">
      <div className="container join">
        <div className="join__card join__card--club reveal" id="fanclub">
          <h2>Fan-klubga qo&apos;shiling</h2>
          <p>
            Birgalikda o&apos;yin ko&apos;ramiz, mini-futbol o&apos;ynaymiz va xayriya
            aksiyalarini tashkil qilamiz. Ariza bir daqiqa oladi.
          </p>
          <Link href="/fanclub" className="btn btn--primary">
            <UserPlus size={18} aria-hidden="true" />
            Ariza qoldirish
          </Link>
        </div>

        <div className="join__card reveal" id="donate">
          <h2>Saytni qo&apos;llab-quvvatlang</h2>
          <p>Sayt reklamasiz, muxlislar hissasi bilan ishlaydi: server, ma&apos;lumotlar va domen.</p>

          {percent !== null && (
            <div className="join__goal">
              <div>
                <span>{currentMonthUz()} maqsadi</span>
                <b>{percent}%</b>
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-label="Oylik maqsad"
                aria-valuemin={0}
                aria-valuemax={s.goal}
                aria-valuenow={s.collected}
              >
                <div className="progress__bar" style={{ width: `${percent}%` }} />
              </div>
            </div>
          )}

          <div className="donate__amounts">
            {TAPS_AMOUNTS.map((a) => (
              <a
                key={a}
                href={TAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="donate__chip"
              >
                {formatSum(a)} <small>so&apos;m</small>
              </a>
            ))}
          </div>
          <Link href="/support" className="panel__more">
            <Heart size={15} aria-hidden="true" /> Boshqa usullar va hisobot
          </Link>
        </div>
      </div>
    </section>
  );
}
