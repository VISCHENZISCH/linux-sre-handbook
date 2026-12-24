import { depot, site } from "@/lib/site";

export const dynamic = "force-static";

// RFC 9116. La date d'expiration est recalculée à chaque mise en ligne.
export function GET() {
  const fin = new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10);
  return new Response(`Contact: ${depot}/security/advisories/new\nExpires: ${fin}T00:00:00.000Z\nPreferred-Languages: fr, en\nCanonical: ${site}/.well-known/security.txt\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
