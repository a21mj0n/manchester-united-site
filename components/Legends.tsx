import Image from "next/image";
import type { Legend } from "@/lib/types";

export default function Legends({ items }: { items: Legend[] }) {
  return (
    <div className="legends">
      {items.map((l) => (
        <article className="legend reveal" key={l.name}>
          {l.img ? (
            <div className="legend__photo">
              <Image src={l.img} alt={l.name} width={96} height={96} />
            </div>
          ) : (
            <div className="legend__init">{l.init}</div>
          )}
          <h2>{l.name}</h2>
          <p className="role">{l.role}</p>
          <p>{l.text}</p>
        </article>
      ))}
    </div>
  );
}
