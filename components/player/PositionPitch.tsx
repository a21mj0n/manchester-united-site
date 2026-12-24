import { isLine, sortedZones, type ZoneCounts, ZONES } from "@/lib/football/zones";

/** Shundan kichik ulushli doiraga foiz sig'maydi */
const LABEL_MIN_SHARE = 0.08;

/**
 * Tik maydon: doira qancha katta bo'lsa, o'sha o'rinda shuncha ko'p o'ynagan.
 * Qanoti noma'lum bo'lsa doira o'rniga butun chiziq bo'ylab yo'lak chiziladi.
 */
export default function PositionPitch({ zones }: { zones: ZoneCounts }) {
  const rows = sortedZones(zones);
  const summary = rows
    .map((r) => `${ZONES[r.zone].label} ${Math.round(r.share * 100)}%`)
    .join(", ");

  return (
    <svg
      className="pos-pitch"
      viewBox="0 0 100 124"
      role="img"
      aria-label={summary ? `Maydondagi o'rinlari: ${summary}` : "O'rin ma'lumoti yo'q"}
    >
      <rect width="100" height="124" rx="4" className="pos-pitch__grass" />
      <g className="pos-pitch__lines">
        <rect x="4" y="4" width="92" height="116" />
        <path d="M4 62H96M26 4v17h48V4M38 4v7h24V4M26 120v-17h48v17M38 120v-7h24v7M42 21a10 10 0 0 0 16 0M42 103a10 10 0 0 1 16 0" />
        <circle cx="50" cy="62" r="11" />
      </g>

      <g className="pos-pitch__marks">
        {rows.map(({ zone, share }) => {
          const { x, y } = ZONES[zone];
          const half = 3 + 5 * share;
          return isLine(zone) ? (
            <rect
              key={zone}
              x={x - 42}
              y={y - half}
              width={84}
              height={2 * half}
              rx={half}
              fillOpacity={0.6}
            />
          ) : (
            <circle key={zone} cx={x} cy={y} r={3 + 10 * Math.sqrt(share)} fillOpacity={0.6 + 0.4 * share} />
          );
        })}
      </g>
      {/* Yozuvlar alohida, hamma doiralar ustida */}
      <g className="pos-pitch__labels">
        {rows
          .filter((r) => r.share >= LABEL_MIN_SHARE)
          .map(({ zone, share }) => (
            <text key={zone} x={ZONES[zone].x} y={ZONES[zone].y}>
              {Math.round(share * 100)}%
            </text>
          ))}
      </g>
    </svg>
  );
}
