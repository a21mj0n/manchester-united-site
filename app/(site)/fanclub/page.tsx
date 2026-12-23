import type { Metadata } from "next";

import FanClub from "@/components/FanClub";
import SubpageShell from "@/components/SubpageShell";

export const metadata: Metadata = {
  title: "Fan-klub — Red Devils Uzbekistan",
  description:
    "O'zbekistondagi Manchester United muxlislari klubiga qo'shiling: birgalikda tomosha, turnirlar va xayriya.",
};

export default function FanClubPage() {
  return (
    <SubpageShell
      title="Fan-klubga qo'shiling"
      sub="Red Devils Uzbekistan — rasmiy bo'lmagan muxlislar jamoasi. Biz birgalikda o'yin ko'ramiz, futbol o'ynaymiz va xayriya aksiyalarini tashkil qilamiz."
    >
      <FanClub />
    </SubpageShell>
  );
}
