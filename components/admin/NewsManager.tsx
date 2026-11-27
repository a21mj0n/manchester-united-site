"use client";

import { Eye, EyeOff, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { formatTashkentDate } from "@/lib/format";

interface Post {
  id: number;
  title: string;
  excerpt: string;
  tag: string;
  tagColor: string;
  image: number;
  /** Yuklangan rasm (/uploads/<nom>) yoki null */
  imageUrl?: string | null;
  meta: string;
  featured: boolean;
  published: boolean;
  /** Kanalga oxirgi yuborilgan vaqt (ISO), yuborilmagan bo'lsa null */
  channelSentAt?: string | null;
}

const EMPTY: Omit<Post, "id"> = {
  title: "",
  excerpt: "",
  tag: "Yangilik",
  tagColor: "default",
  image: 1,
  imageUrl: null,
  meta: "",
  featured: false,
  published: true,
};

export default function NewsManager({
  posts,
  channelReady = false,
}: {
  posts: Post[];
  /** Bot va kanal sozlanganmi — bo'lmasa tugma o'chiq turadi */
  channelReady?: boolean;
}) {
  const [channelMsg, setChannelMsg] = useState<Record<number, { ok: boolean; text: string }>>({});
  const [sendingId, setSendingId] = useState<number | null>(null);

  async function sendToChannel(post: Post) {
    if (post.channelSentAt && !confirm(`"${post.title}" kanalga yana yuborilsinmi?`)) return;
    setSendingId(post.id);
    try {
      const res = await fetch(`/api/admin/news/${post.id}/channel`, { method: "POST" });
      const data = (await res.json()) as { error?: string };
      setChannelMsg((m) => ({
        ...m,
        [post.id]: res.ok
          ? { ok: true, text: "Kanalga yuborildi." }
          : { ok: false, text: data.error ?? "Yuborilmadi." },
      }));
      if (res.ok) router.refresh();
    } catch {
      setChannelMsg((m) => ({ ...m, [post.id]: { ok: false, text: "Serverga ulanib bo'lmadi." } }));
    } finally {
      setSendingId(null);
    }
  }

  const router = useRouter();
  const [editing, setEditing] = useState<Post | null>(null);
  const [draft, setDraft] = useState<Omit<Post, "id">>(EMPTY);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  function resetImage() {
    if (fileRef.current) fileRef.current.value = "";
    setRemoveImage(false);
    setPreview(null);
  }

  function startNew() {
    setEditing(null);
    setDraft(EMPTY);
    resetImage();
    setError("");
    setOpen(true);
  }

  function startEdit(post: Post) {
    setEditing(post);
    const { id: _id, channelSentAt: _sent, ...rest } = post;
    setDraft(rest);
    resetImage();
    setError("");
    setOpen(true);
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setPreview(f ? URL.createObjectURL(f) : null);
    if (f) setRemoveImage(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");

    const url = editing ? `/api/admin/news/${editing.id}` : "/api/admin/news";
    const method = editing ? "PATCH" : "POST";

    // Multipart: matn maydonlari + ixtiyoriy rasm fayli
    const fd = new FormData();
    fd.set("title", draft.title);
    fd.set("excerpt", draft.excerpt);
    fd.set("tag", draft.tag);
    fd.set("tagColor", draft.tagColor);
    fd.set("image", String(draft.image));
    fd.set("meta", draft.meta);
    fd.set("featured", String(draft.featured));
    fd.set("published", String(draft.published));
    const file = fileRef.current?.files?.[0];
    if (file) fd.set("imageFile", file);
    else if (removeImage) fd.set("removeImage", "true");

    try {
      const res = await fetch(url, { method, body: fd });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Saqlab bo'lmadi.");
        return;
      }

      setOpen(false);
      router.refresh();
    } catch {
      setError("Serverga ulanib bo'lmadi.");
    } finally {
      setPending(false);
    }
  }

  async function togglePublished(post: Post) {
    await fetch(`/api/admin/news/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !post.published }),
    });
    router.refresh();
  }

  async function remove(post: Post) {
    if (!confirm(`"${post.title}" o'chirilsinmi?`)) return;
    await fetch(`/api/admin/news/${post.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <>
      <div className="news-admin__bar">
        <button className="btn btn--primary" onClick={startNew}>
          <Plus size={17} aria-hidden="true" /> Yangilik qo'shish
        </button>
      </div>

      {open && (
        <form className="news-form" onSubmit={save}>
          <h3 className="form__title">
            {editing ? "Yangilikni tahrirlash" : "Yangi yangilik"}
          </h3>

          <label className="field">
            <span>Sarlavha</span>
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              maxLength={120}
            />
          </label>

          <label className="field">
            <span>Matn</span>
            <textarea
              rows={3}
              value={draft.excerpt}
              onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
              maxLength={400}
            />
          </label>

          <div className="news-form__row">
            <label className="field">
              <span>Yorliq</span>
              <input
                value={draft.tag}
                onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
                maxLength={30}
              />
            </label>

            <label className="field">
              <span>Yorliq rangi</span>
              <select
                value={draft.tagColor}
                onChange={(e) => setDraft({ ...draft, tagColor: e.target.value })}
              >
                <option value="default">Oddiy</option>
                <option value="red">Qizil</option>
                <option value="gold">Oltin</option>
              </select>
            </label>

            <label className="field">
              <span>Fon naqshi</span>
              <select
                value={draft.image}
                onChange={(e) => setDraft({ ...draft, image: Number(e.target.value) })}
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>Naqsh {n}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="field news-form__image">
            <span>Rasm (ixtiyoriy, JPG/PNG/WebP, 4 MB gacha) — bo'lsa fon naqshi o'rniga chiqadi</span>
            {(preview || (draft.imageUrl && !removeImage)) && (
              <div
                className="news-form__preview"
                style={{ backgroundImage: `url(${preview ?? draft.imageUrl})` }}
                aria-hidden="true"
              />
            )}
            <div className="news-form__image-row">
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onFileChange}
              />
              {draft.imageUrl && !preview && (
                <label className="news-form__remove">
                  <input
                    type="checkbox"
                    checked={removeImage}
                    onChange={(e) => setRemoveImage(e.target.checked)}
                  />
                  Rasmni olib tashlash
                </label>
              )}
            </div>
          </div>

          <label className="field">
            <span>Kichik matn (masalan: Har hafta · Toshkent)</span>
            <input
              value={draft.meta}
              onChange={(e) => setDraft({ ...draft, meta: e.target.value })}
              maxLength={60}
            />
          </label>

          <div className="news-form__checks">
            <label>
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
              />
              Katta karta sifatida ko'rsatilsin
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
              />
              Saytda ko'rinsin
            </label>
          </div>

          {error && <p className="form__msg err">{error}</p>}

          <div className="news-form__actions">
            <button type="submit" className="btn btn--primary" disabled={pending}>
              {pending ? "Saqlanmoqda…" : "Saqlash"}
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
              Bekor qilish
            </button>
          </div>
        </form>
      )}

      {posts.length === 0 ? (
        <p className="admin__empty">
          Hali yangilik yo'q. Qo'shmaguningizcha bosh sahifada standart kartalar turadi.
        </p>
      ) : (
        <div className="news-admin__list">
          {posts.map((p) => (
            <article key={p.id} className={`news-admin${p.published ? "" : " is-hidden"}`}>
              {p.imageUrl ? (
                <div className="news-admin__thumb" style={{ backgroundImage: `url(${p.imageUrl})` }} />
              ) : (
                <div className={`news-admin__thumb news__img--${p.image}`} />
              )}
              <div className="news-admin__body">
                <div className="news-admin__tags">
                  <span className={`tag${p.tagColor === "red" ? " tag--red" : p.tagColor === "gold" ? " tag--gold" : ""}`}>
                    {p.tag}
                  </span>
                  {p.featured && <span className="tag tag--gold">Katta</span>}
                  {!p.published && <span className="tag">Yashirin</span>}
                </div>
                <h3>{p.title}</h3>
                <p>{p.excerpt}</p>
                {p.meta && <span className="news__date">{p.meta}</span>}
              </div>
              <div className="news-admin__actions">
                <button className="mini" onClick={() => startEdit(p)}>
                  <Pencil size={13} aria-hidden="true" /> Tahrirlash
                </button>
                <button className="mini" onClick={() => togglePublished(p)}>
                  {p.published ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
                  {p.published ? "Yashirish" : "Ko'rsatish"}
                </button>
                <button className="mini mini--no" onClick={() => remove(p)}>
                  <Trash2 size={13} aria-hidden="true" /> O&apos;chirish
                </button>
                <button
                  className="mini mini--tg"
                  onClick={() => sendToChannel(p)}
                  disabled={!channelReady || sendingId === p.id}
                  title={
                    !channelReady
                      ? "Kanal sozlanmagan"
                      : p.channelSentAt
                        ? `Yuborilgan: ${formatTashkentDate(p.channelSentAt)}`
                        : "Telegram kanalga yuborish"
                  }
                >
                  <Send size={13} aria-hidden="true" />
                  {sendingId === p.id
                    ? "Yuborilmoqda…"
                    : p.channelSentAt
                      ? "Kanalga yana"
                      : "Kanalga yuborish"}
                </button>
                {channelMsg[p.id] && (
                  <small className={`news-admin__tgmsg ${channelMsg[p.id].ok ? "ok" : "err"}`}>
                    {channelMsg[p.id].text}
                  </small>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
