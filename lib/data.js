import { Redis } from "@upstash/redis";

const KEY = "portfolio:cards";

// Build a Redis client from whichever env var naming Vercel/Upstash injected.
// Returns null when storage isn't configured yet (site still works on defaults).
function client() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function isStorageConfigured() {
  return client() !== null;
}

// The cards shown before you make any edits in the admin panel.
// Edit titles/descriptions here too if you want to change the defaults.
export const DEFAULT_CARDS = [
  {
    id: "healthtech-2055",
    chip: "AI Short Film · Monsoonfish",
    title: "HealthTech in 2055",
    description:
      "Futuristic vision film imagining healthcare 30 years ahead — AI-generated visuals, voice and score, finished in Premiere and After Effects.",
    result: "In production · 2025",
    videoUrl: "",
    thumbImage: "",
    orientation: "landscape",
    categories: ["cinema", "ai"],
    thumb: "t1",
  },
  {
    id: "edtech-2055",
    chip: "AI Short Film · Monsoonfish",
    title: "EdTech in 2055",
    description:
      "Speculative future for classrooms, tutors and students — built with Higgsfield workflows and cinematic editorial direction.",
    result: "In production · 2025",
    videoUrl: "",
    thumbImage: "",
    orientation: "landscape",
    categories: ["cinema", "ai"],
    thumb: "t2",
  },
  {
    id: "ai-commercial-reel",
    chip: "AI Commercial",
    title: "Brand Ad — AI Commercial Reel",
    description:
      "Concept-to-delivery AI commercials for startups and DTC brands — script, visuals, ElevenLabs voice, edit, deliver.",
    result: "Freelance · Multi-brand",
    videoUrl: "",
    thumbImage: "",
    orientation: "landscape",
    categories: ["ai"],
    thumb: "t3",
  },
  {
    id: "motion-reel",
    chip: "Motion Graphics · Reel",
    title: "Motion & Kinetic Type Reel",
    description:
      "After Effects title design, kinetic typography and animated logo work pulled from recent commercials and short films.",
    result: "Multi-project reel",
    videoUrl: "",
    thumbImage: "",
    orientation: "landscape",
    categories: ["motion"],
    thumb: "t4",
  },
  {
    id: "shortform-series",
    chip: "Short-form · Reels",
    title: "Short-form Cinematic Series",
    description:
      "Reels-native edits mixing AI-generated B-roll with clean editorial pacing, sound design and kinetic captions.",
    result: "Ongoing · Social",
    videoUrl: "",
    thumbImage: "",
    orientation: "landscape",
    categories: ["short"],
    thumb: "t5",
  },
  {
    id: "startup-promo",
    chip: "Freelance · Promo",
    title: "Startup Promo — AI + Motion",
    description:
      "Hybrid AI + motion graphics promo for a founder-led brand — story, visuals, voice and 9:16 / 16:9 delivery.",
    result: "Freelance · 2024",
    categories: ["ai", "motion"],
    videoUrl: "",
    thumbImage: "",
    orientation: "landscape",
    thumb: "t6",
  },
];

export async function getCards() {
  const r = client();
  if (!r) return DEFAULT_CARDS;
  try {
    const data = await r.get(KEY);
    if (!data || !Array.isArray(data) || data.length === 0) {
      return DEFAULT_CARDS;
    }
    return data;
  } catch {
    return DEFAULT_CARDS;
  }
}

export async function saveCards(cards) {
  const r = client();
  if (!r) {
    throw new Error(
      "Storage is not connected yet. Add the Upstash Redis integration in your Vercel dashboard (Storage tab)."
    );
  }
  await r.set(KEY, cards);
  return true;
}
