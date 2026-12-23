import type * as THREE from "three";

import type { TrophyId } from "@/lib/trophies";
import { championsLeague } from "./champions-league";
import { faCup } from "./fa-cup";
import type { Fonts } from "./forge";
import { leagueCup } from "./league-cup";
import { premierLeague } from "./premier-league";

/** Kubok modellari. Hammasi kod bilan yasaladi: tashqi model yoki rasm fayli yo'q. */
export const BUILDERS: Record<TrophyId, (fonts: Fonts) => THREE.Group> = {
  "premer-liga": premierLeague,
  "chempionlar-ligasi": championsLeague,
  "angliya-kubogi": ({ text }) => faCup(text),
  "liga-kubogi": leagueCup,
};
