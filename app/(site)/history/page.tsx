import type { Metadata } from "next";
import Link from "next/link";

import SubpageShell from "@/components/SubpageShell";
import Timeline from "@/components/Timeline";
import { getTimeline } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Klub tarixi — Red Devils Uzbekistan",
  description:
    "Manchester United tarixi: 1878-yildagi Newton Heath'dan Trebl va 20-chempionlikkacha.",
};

export default async function HistoryPage() {
  return (
    <SubpageShell
      title="Klub tarixi"
      sub="1878-yildan bugungi kungacha — Qizil iblislar yo'li"
    >
      <Timeline items={await getTimeline()} />
      <p className="section-more">
        <Link href="/legends">Klub afsonalari →</Link>
      </p>
    </SubpageShell>
  );
}
