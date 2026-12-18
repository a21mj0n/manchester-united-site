import type { Metadata } from "next";

import StadiumViewer from "@/components/stadium/StadiumViewer";

export const metadata: Metadata = {
  title: "Old Trafford 3D — Red Devils Uzbekistan",
  description:
    "Old Trafford stadionini 3D ko'rinishda aylanib chiqing: tribunalar, maydon markazi, o'yinchilar tunneli va tashqi fasad.",
};

export default function StadiumPage() {
  return <StadiumViewer />;
}
