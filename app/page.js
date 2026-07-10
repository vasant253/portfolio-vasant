import Portfolio from "./Portfolio";
import { getCards } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const cards = await getCards();
  return <Portfolio cards={cards} />;
}
