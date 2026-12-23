import { Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

/** 3D kuboklar xonasiga chaqiruvchi banner. Sahifani og'irlashtirmaslik uchun rasm. */
export default function TrophyBanner() {
  return (
    <Link href="/trophies" className="trophy-banner reveal">
      <Image
        src="/history/kuboklar-vitrina.webp"
        alt="3D vitrinada to'rtta kubok: Premer-liga, Chempionlar ligasi, Angliya kubogi va Liga kubogi"
        fill
        priority
        sizes="(max-width: 1200px) 100vw, 1156px"
      />
      <div className="trophy-banner__text">
        <h2>Kuboklar xonasi 3D</h2>
        <p>To&apos;rt kubokni aylantirib ko&apos;ring: qaysi yillarda yutilgani yonida chiqadi.</p>
        <span className="btn btn--primary">
          <Trophy size={18} aria-hidden="true" />
          Vitrinani ochish
        </span>
      </div>
    </Link>
  );
}
