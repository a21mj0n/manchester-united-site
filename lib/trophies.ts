/** Kuboklar xonasi (/trophies) uchun ma'lumot: qaysi kubok qachon yutilgan. */

export type TrophyId = "premer-liga" | "chempionlar-ligasi" | "angliya-kubogi" | "liga-kubogi";

export interface TrophyWin {
  /** Mavsum yoki final yili */
  year: string;
  text?: string;
}

export interface Trophy {
  id: TrophyId;
  /** Tugmadagi qisqa nom */
  label: string;
  title: string;
  about: string;
  wins: TrophyWin[];
  note?: string;
}

export const TROPHIES: Trophy[] = [
  {
    id: "premer-liga",
    label: "Premer-liga",
    title: "Premer-liga kubogi",
    about: "Oltin toj, to'p ustiga panja qo'ygan ikki sher va yashil malaxit poydevor. Lentalar chempion klub rangida bo'ladi.",
    wins: [
      { year: "1992/93", text: "26 yillik kutishdan keyingi chempionlik" },
      { year: "1993/94", text: "Angliya kubogi bilan birga" },
      { year: "1995/96", text: "Yana ikki kubok bir mavsumda" },
      { year: "1996/97" },
      { year: "1998/99", text: "Trebl mavsumi" },
      { year: "1999/00" },
      { year: "2000/01", text: "Ketma-ket uchinchi chempionlik" },
      { year: "2002/03" },
      { year: "2006/07" },
      { year: "2007/08", text: "Chempionlar ligasi bilan birga" },
      { year: "2008/09", text: "Yana ketma-ket uchinchi" },
      { year: "2010/11", text: "19-chempionlik: yangi Angliya rekordi" },
      { year: "2012/13", text: "Ser Aleks Fergusonning so'nggi mavsumi" },
    ],
    note: "1992-yilgacha klub Birinchi divizionda yana 7 marta chempion bo'lgan: 1908, 1911, 1952, 1956, 1957, 1965, 1967. Jami 20 ta.",
  },
  {
    id: "chempionlar-ligasi",
    label: "Chempionlar ligasi",
    title: "Chempionlar ligasi kubogi",
    about: "Ikki katta dastasi uchun uni «katta quloqli» deb atashadi.",
    wins: [
      { year: "1968", text: "Benfica, 4:1 (qo'shimcha vaqtda). London" },
      { year: "1999", text: "Bayern Munich, 2:1. Barselona" },
      { year: "2008", text: "Chelsea, 1:1, penaltilarda 6:5. Moskva" },
    ],
  },
  {
    id: "angliya-kubogi",
    label: "Angliya kubogi",
    title: "Angliya kubogi (FA Cup)",
    about: "Uzum boshlari va tok novdalari bilan bezatilgan kumush kubok. G'oliblar nomi poydevordagi halqaga o'yib yoziladi.",
    wins: [
      { year: "1909", text: "Bristol City, 1:0" },
      { year: "1948", text: "Blackpool, 4:2" },
      { year: "1963", text: "Leicester City, 3:1" },
      { year: "1977", text: "Liverpool, 2:1" },
      { year: "1983", text: "Brighton, 2:2, qayta o'yinda 4:0" },
      { year: "1985", text: "Everton, 1:0 (qo'shimcha vaqtda)" },
      { year: "1990", text: "Crystal Palace, 3:3, qayta o'yinda 1:0" },
      { year: "1994", text: "Chelsea, 4:0" },
      { year: "1996", text: "Liverpool, 1:0" },
      { year: "1999", text: "Newcastle United, 2:0" },
      { year: "2004", text: "Millwall, 3:0" },
      { year: "2016", text: "Crystal Palace, 2:1 (qo'shimcha vaqtda)" },
      { year: "2024", text: "Manchester City, 2:1" },
    ],
  },
  {
    id: "liga-kubogi",
    label: "Liga kubogi",
    title: "Liga kubogi (EFL Cup)",
    about: "Uch dastali kumush kosa, 1960/61-yilgi birinchi mavsumdan beri o'ynaladi. Hozir homiy nomi bilan Carabao Cup deb ataladi.",
    wins: [
      { year: "1992", text: "Nottingham Forest, 1:0" },
      { year: "2006", text: "Wigan Athletic, 4:0" },
      { year: "2009", text: "Tottenham, 0:0, penaltilarda 4:1" },
      { year: "2010", text: "Aston Villa, 2:1" },
      { year: "2017", text: "Southampton, 3:2" },
      { year: "2023", text: "Newcastle United, 2:0" },
    ],
  },
];
