import { getSupabaseClient } from "@/lib/supabase";
import { SITE, localizedUrl } from "@/lib/seo";
import { formatConsultationPrice } from "@/lib/consultation-catalog";
import { CONSULTATION_DETAILS } from "@/lib/consultation-details";

export const revalidate = 3600;

// https://llmstxt.org — a curated, Markdown overview for LLM crawlers/agents,
// not a full site index (that's sitemap.xml's job). Requires an H1 title and
// at least one link; a Next.js App Router folder named exactly "llms.txt"
// maps to that literal path, same trick used for robots.txt/sitemap.xml.
export async function GET() {
  const supabase = getSupabaseClient();
  const [{ data: categories }, { data: posts }, { data: consultations }] = await Promise.all([
    supabase
      .from("categories")
      .select("name, slug, description")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("blog_posts")
      .select("title, slug, excerpt")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(30),
    supabase
      .from("consultation_categories")
      .select("name, slug, description, price")
      .eq("is_active", true)
      .gt("price", 0)
      .order("sort_order", { ascending: true })
  ]);

  const shopLinks = (categories ?? [])
    .map((c) => `- [${c.name}](${localizedUrl(c.slug)}): ${c.description || `Shop ${c.name} from ${SITE.name}`}`)
    .join("\n");

  const consultationLinks = (consultations ?? [])
    .map((c) => {
      const summary = CONSULTATION_DETAILS[c.slug]?.intro ?? c.description ?? "";
      return `- [${c.name}](${localizedUrl(`consultation/${c.slug}`)}): ${formatConsultationPrice(Number(c.price))}${summary ? `. ${summary}` : ""}`;
    })
    .join("\n");

  const guideLinks = (posts ?? [])
    .map((p) => `- [${p.title}](${localizedUrl(`blog/${p.slug}`)}): ${p.excerpt}`)
    .join("\n");

  const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} sells lab-certified gemstones, Rudraksha, and crystal bracelets, and offers Vastu consultations, Vedic astrology consultations, and purohit (priest) booking for pujas and rituals. Based in ${SITE.contact.address.locality}, ${SITE.contact.address.region}, ${SITE.contact.address.country}, serving customers across India.

- Address: ${SITE.contact.address.short}, India
- Store hours: ${SITE.hours.display}
- Phone / WhatsApp: ${SITE.contact.phoneDisplay}
- Consultations: online by video call, bookable from anywhere in India

## Shop
${shopLinks}

## Services
- [Book a Consultation](${localizedUrl("consultation")}): Vedic astrology, Vastu and business consultations, online by video call
- [Astrologer in Silchar](${localizedUrl("astrologer-in-silchar")}): Visit the Rangirkhari store or consult online; astrologers, fees, hours and directions
- [Book a Purohit](${localizedUrl("purohit-booking")}): Book a priest for pujas and rituals, with pricing and material options

## Free Vedic Tools
- [Daily Horoscope](${localizedUrl("horoscope")}): Free daily horoscope for all 12 zodiac signs, updated every day (IST)
- [Free Kundli](${localizedUrl("free-kundli")}): Generate a free Vedic birth chart (Kundli) from date, time and place of birth
- [Gemstone Recommendation](${localizedUrl("gemstone-recommendation")}): Vedic gemstone suggestions by zodiac sign, with the ruling planet and how each stone is traditionally worn

${consultationLinks ? `## Consultations\n${consultationLinks}\n\n` : ""}${guideLinks ? `## Guides\n- [Blog](${localizedUrl("blog")}): All articles\n${guideLinks}\n\n` : ""}## Company
- [About Us](${localizedUrl("about")})
- [Contact Us](${localizedUrl("contact")})

## Legal
- [Privacy Policy](${localizedUrl("privacy-policy")})
- [Terms & Conditions](${localizedUrl("terms-conditions")})
- [Shipping & Exchange](${localizedUrl("shipping-policy")})
- [Refund & Cancellation Policy](${localizedUrl("refund-policy")})
`;

  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" }
  });
}
