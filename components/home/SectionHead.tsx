import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** Bosh sahifadagi bo'lim sarlavhasi: chapda nom, o'ngda to'liq sahifa havolasi. */
export default function SectionHead({
  title,
  href,
  more,
}: {
  title: string;
  href: string;
  more: string;
}) {
  return (
    <div className="home-head reveal">
      <h2 className="section__title">{title}</h2>
      <Link href={href}>
        {more}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}
