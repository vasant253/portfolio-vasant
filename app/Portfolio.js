"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/constants";

// Convert a YouTube/Vimeo watch URL into an embeddable player URL.
function toEmbed(url) {
  if (!url) return "";
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) return url;
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
    // Google Drive — turn a share link into an embeddable preview.
    // Handles /file/d/FILE_ID/view and ?id=FILE_ID forms.
    if (u.hostname.includes("drive.google.com")) {
      let id = "";
      const parts = u.pathname.split("/").filter(Boolean);
      const dIdx = parts.indexOf("d");
      if (dIdx !== -1 && parts[dIdx + 1]) id = parts[dIdx + 1];
      if (!id) id = u.searchParams.get("id") || "";
      if (id) return `https://drive.google.com/file/d/${id}/preview`;
    }
    return url;
  } catch {
    return url;
  }
}

// Pull the file ID out of a Google Drive link.
function driveFileId(url) {
  if (!url) return "";
  try {
    const u = new URL(url);
    if (!u.hostname.includes("drive.google.com")) return "";
    const parts = u.pathname.split("/").filter(Boolean);
    const dIdx = parts.indexOf("d");
    if (dIdx !== -1 && parts[dIdx + 1]) return parts[dIdx + 1];
    return u.searchParams.get("id") || "";
  } catch {
    return "";
  }
}

// Pick the thumbnail image for a card:
//   1) an explicit thumbnail (Drive link or any image URL), else
//   2) auto-generated from the video (YouTube or Drive), else
//   3) null → fall back to the gradient.
function resolveThumb(card) {
  if (card.thumbImage) {
    const id = driveFileId(card.thumbImage);
    if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;
    return card.thumbImage;
  }
  const v = card.videoUrl;
  if (v) {
    try {
      const u = new URL(v);
      if (u.hostname.includes("youtu.be")) {
        return `https://img.youtube.com/vi/${u.pathname.slice(1)}/hqdefault.jpg`;
      }
      if (u.hostname.includes("youtube.com")) {
        const yid = u.searchParams.get("v");
        if (yid) return `https://img.youtube.com/vi/${yid}/hqdefault.jpg`;
      }
    } catch {
      /* not a parseable URL */
    }
    const did = driveFileId(v);
    if (did) return `https://drive.google.com/thumbnail?id=${did}&sz=w1200`;
  }
  return null;
}

function toTC(sec) {
  const FPS = 24;
  const f = Math.floor((sec % 1) * FPS);
  const s = Math.floor(sec) % 60;
  const m = Math.floor(sec / 60) % 60;
  const h = Math.floor(sec / 3600);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(h)}:${p(m)}:${p(s)}:${p(f)}`;
}

export default function Portfolio({ cards }) {
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(null); // card open in lightbox
  const playheadRef = useRef(null);
  const tcRef = useRef(null);

  // Deterministic waveform bar heights (avoids SSR/CSR hydration mismatch).
  const bars = Array.from({ length: 90 }, (_, i) =>
    Math.round(12 + Math.abs(Math.sin(i * 0.5)) * 40 + ((i * 7) % 13))
  );

  // Scroll playhead + timecode
  useEffect(() => {
    const TOTAL = 120;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const prog = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (playheadRef.current)
        playheadRef.current.style.width = prog * 100 + "%";
      if (tcRef.current) tcRef.current.textContent = toTC(prog * TOTAL);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Reveal-on-scroll for section headings
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Esc closes the lightbox
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const openCard = (c) => setActive(c);

  return (
    <>
      <div id="playhead" ref={playheadRef} aria-hidden="true" />

      {/* TOP BAR */}
      <header className="topbar">
        <div className="file-tag">
          <span className="rec-dot" aria-hidden="true" />
          <b>vasant_portfolio_v1.prproj</b>
          <span>· saved</span>
        </div>
        <div className="tc-hud">
          <nav className="nav" aria-label="Main">
            <a href="#work">Work</a>
            <a href="#process">Process</a>
            <a href="#toolkit">Toolkit</a>
            <a href="#hire">Hire</a>
          </nav>
          <span id="timecode" ref={tcRef} aria-label="scroll timecode">
            00:00:00:00
          </span>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="hero wrap" id="top">
          <p className="eyebrow">
            AI Video Editor · Visual Storyteller — Pune, India / Remote
          </p>
          <h1>
            Stories from
            <br />
            <span className="cut">tomorrow,</span>
            <br />
            <span className="hold">cut</span> today.
          </h1>
          <p className="hero-sub">
            I&apos;m <b>Vasant Gawade</b> — a video editor and AI visual
            storyteller building cinematic commercials with <b>Higgsfield</b>,{" "}
            <b>ElevenLabs</b> and the <b>Adobe suite</b>. Full-time at{" "}
            <b>Monsoonfish</b> directing AI-driven futures like HealthTech and
            EdTech in 2055. Freelance briefs welcome.
          </p>
          <div className="hero-cta">
            <a className="btn btn-rec" href="#hire">
              ● Start a project
            </a>
            <a className="btn btn-ghost" href="#work">
              View selected work ↓
            </a>
          </div>

          <div className="strip" aria-hidden="true">
            <div className="waveform">
              {bars.map((h, i) => (
                <span
                  key={i}
                  style={{ height: h + "px", animationDelay: i * 0.04 + "s" }}
                />
              ))}
            </div>
            <div className="strip-meta">
              <span>A1 · MASTER_MIX.WAV</span>
              <span>MONSOONFISH · FREELANCE 2023 → NOW</span>
              <span>23.976 FPS</span>
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        <div className="tracks" aria-hidden="true">
          <div className="track-row">
            <div className="track-label">V1</div>
            <div className="marquee">
              <div className="marquee-inner">
                {[
                  "AI Commercials",
                  "Cinematic Storytelling",
                  "Motion Graphics",
                  "Short-form",
                  "Social Campaigns",
                  "Prompt-driven Visuals",
                  "AI Commercials",
                  "Cinematic Storytelling",
                  "Motion Graphics",
                  "Short-form",
                  "Social Campaigns",
                  "Prompt-driven Visuals",
                ].map((t, i) => (
                  <span key={i}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* WORK */}
        <section id="work" className="wrap">
          <div className="sec-head reveal">
            <h2>Selected Work</h2>
            <span className="sec-tc">BIN 01 — HOVER TO SCRUB · CLICK TO PLAY</span>
          </div>

          <div className="bins reveal" role="tablist" aria-label="Filter projects">
            <button
              className={`bin ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                className={`bin ${filter === c.key ? "active" : ""}`}
                onClick={() => setFilter(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid">
            {cards.map((c) => {
              const cats = c.categories || [];
              const visible = filter === "all" || cats.includes(filter);
              const isPortrait = c.orientation === "portrait";
              const thumbSrc = resolveThumb(c);
              return (
                <button
                  key={c.id}
                  className={`card ${isPortrait ? "portrait" : ""} ${
                    visible ? "" : "hidden"
                  }`}
                  onClick={() => openCard(c)}
                  aria-label={`Play: ${c.title}`}
                >
                  <div
                    className={`thumb ${c.thumb || "t1"}`}
                    onMouseMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      const x = Math.min(
                        Math.max((e.clientX - r.left) / r.width, 0),
                        1
                      );
                      e.currentTarget.style.backgroundPosition =
                        x * 100 + "% 50%";
                      const line =
                        e.currentTarget.querySelector(".scrub-line");
                      if (line) line.style.left = x * 100 + "%";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundPosition = "0% 50%";
                    }}
                  >
                    {thumbSrc ? (
                      <img
                        className="thumb-img"
                        src={thumbSrc}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                      />
                    ) : null}
                    <div className="scrub-line" />
                    <div className="play-ring">
                      <div />
                    </div>
                    <span className="thumb-tc">
                      {c.videoUrl ? "▶ PLAY" : "SOON"}
                    </span>
                  </div>
                  <div className="card-meta">
                    {c.chip ? <span className="chip">{c.chip}</span> : null}
                    <h3>{c.title}</h3>
                    {c.description ? <p>{c.description}</p> : null}
                    {c.result ? (
                      <span className="result">{c.result}</span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
          {cards.length === 0 ? (
            <p className="empty-note">
              No projects yet. Add some from the admin panel.
            </p>
          ) : null}
        </section>

        {/* PROCESS */}
        <section className="process" id="process">
          <div className="wrap">
            <div className="sec-head reveal">
              <h2>Concept to Master, in Four Cuts</h2>
              <span className="sec-tc">SEQUENCE 02 — HOW I WORK</span>
            </div>
            <div className="steps reveal">
              <div className="step">
                <span className="n">IN — 01</span>
                <h3>Concept &amp; Story</h3>
                <p>
                  Lock the story, audience and vision. For AI work, we shape the
                  world you want to see before a single prompt goes in — the film
                  is decided here.
                </p>
              </div>
              <div className="step">
                <span className="n">02</span>
                <h3>AI Generation</h3>
                <p>
                  Prompt and iterate with Higgsfield, ElevenLabs and supporting
                  AI models. Curated selects, not scattered outputs — every asset
                  earns the timeline.
                </p>
              </div>
              <div className="step">
                <span className="n">03</span>
                <h3>Edit &amp; Compose</h3>
                <p>
                  Assemble in Premiere, motion in After Effects. Kinetic type,
                  sound design, transitions — the human craft that makes AI feel
                  intentional.
                </p>
              </div>
              <div className="step">
                <span className="n">OUT — 04</span>
                <h3>Grade &amp; Deliver</h3>
                <p>
                  Color grade, final mix, and platform-mastered exports — 9:16,
                  1:1, 16:9. Two revision rounds included on every project.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* TOOLKIT */}
        <section id="toolkit" className="wrap">
          <div className="sec-head reveal">
            <h2>Stack &amp; Services</h2>
            <span className="sec-tc">BIN 03 — WHAT I BRING</span>
          </div>
          <div className="split">
            <div className="reveal">
              <h3>Stack</h3>
              <div className="list">
                <div className="list-row">
                  <span className="l">Higgsfield</span>
                  <span className="r">AI VIDEO · IMAGE</span>
                </div>
                <div className="list-row">
                  <span className="l">ElevenLabs</span>
                  <span className="r">AI VOICE · SOUND</span>
                </div>
                <div className="list-row">
                  <span className="l">Google Labs AI</span>
                  <span className="r">GENERATION MODELS</span>
                </div>
                <div className="list-row">
                  <span className="l">Premiere Pro</span>
                  <span className="r">EDITORIAL</span>
                </div>
                <div className="list-row">
                  <span className="l">After Effects</span>
                  <span className="r">MOTION · VFX</span>
                </div>
                <div className="list-row">
                  <span className="l">Photoshop</span>
                  <span className="r">ASSETS · GRAPHICS</span>
                </div>
              </div>
            </div>
            <div className="reveal">
              <h3>Services</h3>
              <div className="list">
                <div className="list-row">
                  <span className="l">AI Commercials</span>
                  <span className="r">CINEMATIC · BRAND</span>
                </div>
                <div className="list-row">
                  <span className="l">Cinematic Short Films</span>
                  <span className="r">STORYTELLING</span>
                </div>
                <div className="list-row">
                  <span className="l">Motion Graphics</span>
                  <span className="r">TITLES · KINETIC TYPE</span>
                </div>
                <div className="list-row">
                  <span className="l">Short-form Content</span>
                  <span className="r">REELS · SHORTS</span>
                </div>
                <div className="list-row">
                  <span className="l">Social Campaigns</span>
                  <span className="r">MULTI-PLATFORM</span>
                </div>
                <div className="list-row">
                  <span className="l">Post-production</span>
                  <span className="r">EDIT · SOUND · DELIVERY</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HIRE */}
        <section id="hire" className="wrap" style={{ paddingTop: 0 }}>
          <div className="sec-head reveal">
            <h2>Two Ways to Work With Me</h2>
            <span className="sec-tc">SEQUENCE 04 — PICK YOUR EDIT</span>
          </div>
          <div className="paths">
            <div className="path freelance reveal">
              <span className="tag">For brands, creators &amp; agencies</span>
              <h3>Freelance / Retainer</h3>
              <p>
                Project-based AI commercials or a monthly content pipeline. From
                concept and prompting to final delivery — all handled
                end-to-end.
              </p>
              <ul>
                <li>Concept-to-delivery on AI commercials</li>
                <li>Cinematic short films and brand videos</li>
                <li>Fixed quotes, tight turnarounds</li>
              </ul>
              <a
                className="btn btn-rec"
                href="mailto:vasantgawade253@gmail.com?subject=Freelance%20project"
              >
                ● Get a quote
              </a>
            </div>
            <div className="path fulltime reveal">
              <span className="tag">
                For studios, production houses &amp; in-house teams
              </span>
              <h3>Full-time / Contract</h3>
              <p>
                Currently at Monsoonfish editing AI-driven futures. Open to
                select roles where AI storytelling, motion craft and end-to-end
                ownership are the job.
              </p>
              <ul>
                <li>AI-native workflows + traditional editorial</li>
                <li>Remote-first, Pune-based</li>
                <li>Full résumé and reel on request</li>
              </ul>
              <a
                className="btn btn-ghost"
                href="mailto:vasantgawade253@gmail.com?subject=Full-time%20opportunity"
              >
                Request résumé + reel →
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="contact">
        <div className="wrap">
          <div className="foot-grid">
            <h2 className="reveal">
              Got a brief?
              <br />
              <a href="mailto:vasantgawade253@gmail.com">Let&apos;s build it.</a>
            </h2>
            <div className="foot-links reveal">
              <span className="avail">Booking freelance — Q1 2026</span>
              <a href="mailto:vasantgawade253@gmail.com">
                vasantgawade253@gmail.com
              </a>
              <a href="tel:+918766541388">+91 87665 41388</a>
              <a href="#">Instagram ↗</a>
              <a href="#">YouTube ↗</a>
              <a href="#">LinkedIn ↗</a>
            </div>
          </div>
          <div className="foot-bottom">
            <span>© 2026 VASANT GAWADE — CUT WITH CARE · PUNE, IN</span>
            <span>END OF SEQUENCE</span>
          </div>
        </div>
      </footer>

      {/* LIGHTBOX */}
      {active ? (
        <div className="lightbox" onClick={() => setActive(null)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-bar">
              <h4>{active.title}</h4>
              <button className="lightbox-close" onClick={() => setActive(null)}>
                ✕ Close
              </button>
            </div>
            <div
              className={`lightbox-frame ${
                active.orientation === "portrait" ? "portrait" : ""
              }`}
            >
              {active.videoUrl ? (
                <iframe
                  src={toEmbed(active.videoUrl)}
                  title={active.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="lightbox-empty">
                  No video linked yet.
                  <br />
                  Add a YouTube or Vimeo link in the admin panel.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
