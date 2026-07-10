"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, THUMBS } from "@/lib/constants";

function blankCard() {
  return {
    id: "card-" + Math.random().toString(36).slice(2, 8),
    chip: "",
    title: "New Project",
    description: "",
    result: "",
    videoUrl: "",
    thumbImage: "",
    orientation: "landscape",
    categories: [],
    thumb: "t1",
  };
}

export default function AdminPage() {
  const router = useRouter();
  const [cards, setCards] = useState(null);
  const [banner, setBanner] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/cards")
      .then((r) => r.json())
      .then((d) => setCards(Array.isArray(d.cards) ? d.cards : []))
      .catch(() =>
        setBanner({ type: "err", text: "Couldn't load projects." })
      );
  }, []);

  function update(i, field, value) {
    setCards((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: value };
      return next;
    });
  }

  function toggleCat(i, key) {
    setCards((prev) => {
      const next = [...prev];
      const set = new Set(next[i].categories || []);
      set.has(key) ? set.delete(key) : set.add(key);
      next[i] = { ...next[i], categories: [...set] };
      return next;
    });
  }

  function move(i, dir) {
    setCards((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function remove(i) {
    setCards((prev) => prev.filter((_, idx) => idx !== i));
  }

  function add() {
    setCards((prev) => [...prev, blankCard()]);
  }

  async function save() {
    setSaving(true);
    setBanner({ type: "", text: "" });
    try {
      const res = await fetch("/api/cards", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cards }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBanner({ type: "ok", text: "Saved. Your live site is updated." });
      } else {
        setBanner({ type: "err", text: data.error || "Save failed." });
      }
    } catch {
      setBanner({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (cards === null) {
    return (
      <div className="admin-wrap">
        <p className="sub">Loading projects…</p>
      </div>
    );
  }

  return (
    <>
      <div className="admin-bar">
        <div className="brand">
          <span className="rec-dot" aria-hidden="true" />
          <b>Portfolio Admin</b>
        </div>
        <div className="admin-actions">
          <a className="btn btn-ghost" href="/" target="_blank">
            View site ↗
          </a>
          <button className="btn btn-ghost" onClick={logout}>
            Log out
          </button>
          <button className="btn btn-rec" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "● Save changes"}
          </button>
        </div>
      </div>

      <div className="admin-wrap">
        <h2>Projects</h2>
        <p className="sub">
          Edit any field, paste a YouTube or Vimeo link into Video URL, then
          hit Save. Changes go live immediately.
        </p>

        {banner.text ? (
          <div className={`save-banner ${banner.type}`}>{banner.text}</div>
        ) : null}

        {cards.map((c, i) => (
          <div className="editor-card" key={c.id || i}>
            <div className="editor-head">
              <span className="idx">CLIP {String(i + 1).padStart(2, "0")}</span>
              <div className="ops">
                <button
                  className="op"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label="Move up"
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  className="op"
                  onClick={() => move(i, 1)}
                  disabled={i === cards.length - 1}
                  aria-label="Move down"
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  className="op del"
                  onClick={() => remove(i)}
                  aria-label="Delete"
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="editor-grid">
              <div className="field full">
                <label>Title</label>
                <input
                  className="input"
                  value={c.title || ""}
                  onChange={(e) => update(i, "title", e.target.value)}
                />
              </div>

              <div className="field full">
                <label>Description</label>
                <textarea
                  className="input"
                  value={c.description || ""}
                  onChange={(e) => update(i, "description", e.target.value)}
                />
              </div>

              <div className="field">
                <label>Tag / Label (chip)</label>
                <input
                  className="input"
                  value={c.chip || ""}
                  onChange={(e) => update(i, "chip", e.target.value)}
                  placeholder="AI Commercial · Monsoonfish"
                />
              </div>

              <div className="field">
                <label>Result line</label>
                <input
                  className="input"
                  value={c.result || ""}
                  onChange={(e) => update(i, "result", e.target.value)}
                  placeholder="In production · 2025"
                />
              </div>

              <div className="field full">
                <label>Video URL (YouTube, Vimeo or Google Drive)</label>
                <input
                  className="input"
                  value={c.videoUrl || ""}
                  onChange={(e) => update(i, "videoUrl", e.target.value)}
                  placeholder="YouTube / Vimeo / Google Drive share link"
                />
                <span className="hint">
                  Google Drive: set the file to “Anyone with the link”. Leave
                  empty to show a “SOON” badge instead of a play button.
                </span>
              </div>

              <div className="field">
                <label>Categories (for the filter bar)</label>
                <div className="cats">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      className={`cat-chip ${
                        (c.categories || []).includes(cat.key) ? "on" : ""
                      }`}
                      onClick={() => toggleCat(i, cat.key)}
                      type="button"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Video orientation</label>
                <select
                  className="input"
                  value={c.orientation || "landscape"}
                  onChange={(e) => update(i, "orientation", e.target.value)}
                >
                  <option value="landscape">
                    Landscape (16:9 — wide)
                  </option>
                  <option value="portrait">Vertical (9:16 — Reels)</option>
                </select>
                <span className="hint">
                  Pick Vertical for phone-shaped videos — the card and player
                  turn vertical.
                </span>
              </div>

              <div className="field full">
                <label>Thumbnail image (optional)</label>
                <input
                  className="input"
                  value={c.thumbImage || ""}
                  onChange={(e) => update(i, "thumbImage", e.target.value)}
                  placeholder="Google Drive image link or any image URL"
                />
                <span className="hint">
                  Leave empty and I&apos;ll auto-pull a frame from the video.
                  Drive images must be shared “Anyone with the link”.
                </span>
              </div>

              <div className="field">
                <label>Fallback color (if no thumbnail)</label>
                <select
                  className="input"
                  value={c.thumb || "t1"}
                  onChange={(e) => update(i, "thumb", e.target.value)}
                >
                  {THUMBS.map((t, idx) => (
                    <option key={t} value={t}>
                      Gradient {idx + 1}
                    </option>
                  ))}
                </select>
                {c.thumbImage ? (
                  <img
                    className="thumb-mini"
                    src={c.thumbImage}
                    alt=""
                    style={{ width: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <div className={`thumb-mini ${c.thumb || "t1"}`} />
                )}
              </div>
            </div>
          </div>
        ))}

        <button className="add-card" onClick={add}>
          + Add project
        </button>
      </div>
    </>
  );
}
