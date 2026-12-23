import type { Metadata } from "next";

import TrophyRoom from "@/components/trophies/TrophyRoom";

export const metadata: Metadata = {
  title: "Kuboklar xonasi 3D — Red Devils Uzbekistan",
  description:
    "Manchester United yutgan Premer-liga, Chempionlar ligasi, Angliya kubogi va Liga kubogi 3D vitrinada: aylantiring va qaysi yillarda yutilganini ko'ring.",
};

export default function TrophiesPage() {
  return <TrophyRoom />;
}
