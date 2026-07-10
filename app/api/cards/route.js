import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCards, saveCards } from "@/lib/data";
import { verifySession, COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const cards = await getCards();
  return NextResponse.json({ cards });
}

export async function PUT(req) {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!Array.isArray(body?.cards)) {
    return NextResponse.json(
      { error: "Expected a { cards: [...] } payload." },
      { status: 400 }
    );
  }

  try {
    await saveCards(body.cards);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
