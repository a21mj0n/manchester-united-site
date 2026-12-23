import type { Metadata } from "next";
import Link from "next/link";

import Legends from "@/components/Legends";
import SubpageShell from "@/components/SubpageShell";
import { getLegends } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Afsonalar — Red Devils Uzbekistan",
  description:
    "Manchester United afsonalari: Ferguson, Charlton, Best, Kantona, Gigs, Skoulz, Ronaldu va Runi.",
};

export default async function LegendsPage() {
  return (
    <SubpageShell
      title="Afsonalar"
      sub="Old Trafford maydonini abadiy o'ziga bo'ysundirganlar"
    >
      <Legends items={await getLegends()} />
      <p className="section-more">
        <Link href="/history">Klub tarixi →</Link>
      </p>
    </SubpageShell>
  );
}
