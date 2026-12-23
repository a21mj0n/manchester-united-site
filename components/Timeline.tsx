import Image from "next/image";

import type { CreditedPhoto, TimelineItem } from "@/lib/types";

function Photo({ photo }: { photo: CreditedPhoto }) {
  return (
    <figure className="tl-photo">
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes="(max-width: 820px) 100vw, 480px"
      />
      <figcaption>
        {photo.caption}
        <small>
          Surat:{" "}
          <a href={photo.source} target="_blank" rel="noopener noreferrer">
            {photo.author}
          </a>
          {" · "}
          {photo.licenseUrl ? (
            <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">
              {photo.license}
            </a>
          ) : (
            photo.license
          )}
        </small>
      </figcaption>
    </figure>
  );
}

export default function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <div className="timeline">
      {items.map((t) => (
        <div className="tl-item reveal" key={t.year}>
          <b>{t.year}</b>
          <h2>{t.title}</h2>
          <p>{t.text}</p>
          {t.photos && (
            <div className="tl-photos">
              {t.photos.map((p) => (
                <Photo photo={p} key={p.src} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
