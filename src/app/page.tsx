import QuoteApp from "@/components/QuoteApp";
import type { Quote } from "@/lib/data";

// Public read — RLS allows anon select, so no session is needed here.
// Every quote is fetched once; all filtering and search happens in the browser.
async function getQuotes(): Promise<Quote[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const res = await fetch(`${url}/rest/v1/quotes?select=*&limit=5000`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 30 },
    });
    return res.ok ? await res.json() : [];
  } catch {
    return []; // the app still renders; the feed is just empty
  }
}

export default async function Page() {
  return <QuoteApp initial={await getQuotes()} />;
}
