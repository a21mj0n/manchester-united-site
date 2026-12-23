import type { CSSProperties } from "react";

/**
 * Ko'rinish maydoniga kirganda 0 dan `to` gacha sanaydi. Sanoq CSS'da
 * (@property --count), boshlanishini RevealProvider beradi. Haqiqiy son
 * HTML'da turadi — qidiruv tizimi va ekran o'quvchi nolni ko'rmaydi.
 */
export default function Counter({ to }: { to: number }) {
  return (
    <b className="count" style={{ "--to": to } as CSSProperties}>
      <span className="sr-only">{to}</span>
    </b>
  );
}
