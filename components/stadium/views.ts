/** Tayyor kuzatuv nuqtalari va ular haqidagi qisqa ma'lumot */
export type Zone = "orbit" | "lower" | "second" | "third" | "south" | "tunnel" | "outside";

export interface View {
  id: string;
  label: string;
  title: string;
  text: string;
  zone: Zone;
  pos: [number, number, number];
  look: [number, number, number];
}

export const VIEWS: View[] = [
  {
    id: "umumiy", label: "Umumiy", zone: "orbit", title: "Old Trafford",
    text: "1910-yildan buyon Manchester Unitedning uyi. Sig'imi 74 mingdan ortiq: Angliyadagi eng katta klub stadioni.",
    pos: [175, 125, 165], look: [0, 6, 0],
  },
  {
    id: "maydon", label: "Maydon markazi", zone: "lower", title: "Maydon markazi",
    text: "O'yinchilar ko'zi bilan: to'rt tomondan tribunalar o'rab turadi. Maydon o'lchami 105 × 68 metr.",
    pos: [0, 1.75, 4], look: [-30, 9, -30],
  },
  {
    id: "tunnel", label: "Tunnel", zone: "tunnel", title: "O'yinchilar tunneli",
    text: "Jamoalar maydonga janubi-g'arbiy burchakdagi shu yo'lakdan chiqadi. Oldinga yurib, maydonga o'ting.",
    pos: [-70.5, 1.75, 51.5], look: [-50, 1.9, 31],
  },
  {
    id: "stretford", label: "Stretford End", zone: "second", title: "Stretford End",
    text: "G'arbiy tribuna. Klubning eng ovozi baland muxlislari shu darvoza ortida yig'iladi.",
    pos: [-91, 22.6, 5], look: [0, 2, 0],
  },
  {
    id: "ferguson", label: "Ferguson Stand", zone: "third", title: "Sir Alex Ferguson Stand",
    text: "Uch yarusli shimoliy tribuna, stadiondagi eng kattasi. 2011-yilda ser Aleks Fergyuson nomi berilgan.",
    pos: [6, 31.2, -83.5], look: [0, 0, 8],
  },
  {
    id: "charlton", label: "Charlton Stand", zone: "south", title: "Sir Bobby Charlton Stand",
    text: "Janubiy tribuna, stadionning eng eski tomoni. 2016-yildan ser Bobbi Charlton nomi bilan ataladi.",
    pos: [5, 12.8, 63.5], look: [0, 6, -30],
  },
  {
    id: "east", label: "East Stand", zone: "second", title: "East Stand",
    text: "Sharqiy tribuna. Tashqarisida oynavand fasad va mashhur \"MANCHESTER UNITED\" yozuvi joylashgan.",
    pos: [91, 22.6, -6], look: [0, 2, 0],
  },
  {
    id: "burchak", label: "Burchak bayrog'i", zone: "lower", title: "Burchak bayrog'i",
    text: "Burchak to'pi tepiladigan nuqta: ro'parada Stretford End va Sir Alex Ferguson Stand.",
    pos: [55, 1.75, 36.2], look: [0, 7, -10],
  },
  {
    id: "fasad", label: "Bosh fasad", zone: "outside", title: "Sharqiy maydoncha",
    text: "\"United Trinity\" haykali: Jorj Best, Denis Lou va Bobbi Charlton. 2008-yilda o'rnatilgan.",
    pos: [184, 1.75, 5], look: [125, 14, 0],
  },
];
