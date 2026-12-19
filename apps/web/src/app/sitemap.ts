import type { MetadataRoute } from "next";
import { getSupabaseClient } from "@/lib/supabase";
import { localizedUrl, hreflangAlternates } from "@/lib/seo";
import { INDEXABLE_LOCALES } from "@/lib/locales";
import { SIGNS } from "@/lib/astro/core";

export const revalidate = 3600;

const STATIC_PATHS: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/consultation", changeFrequency: "weekly", priority: 0.9 },
  { path: "/astrologer-in-silchar", changeFrequency: "monthly", priority: 0.9 },
  { path: "/horoscope", changeFrequency: "daily", priority: 0.8 },
  { path: "/free-kundli", changeFrequency: "monthly", priority: 0.8 },
  { path: "/gemstone-recommendation", changeFrequency: "monthly", priority: 0.8 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/testimonials", changeFrequency: "weekly", priority: 0.6 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms-conditions", changeFrequency: "yearly", priority: 0.3 },
  { path: "/shipping-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/refund-policy", changeFrequency: "yearly", priority: 0.3 }
];

/** Start of today in India (IST, UTC+5:30) - when daily horoscope content turns over. */
function istDayStart(): Date {
  const IST_OFFSET_MS = 330 * 60 * 1000;
  const istNow = new Date(Date.now() + IST_OFFSET_MS);
  return new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()) - IST_OFFSET_MS);
}

// lastModified is omitted (not faked with the build time) when we don't know
// when a page's content really changed: search engines learn to ignore a
// sitemap whose lastmod is always "now".
function entriesForPath(
  path: string,
  lastModified: Date | undefined,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number
): MetadataRoute.Sitemap {
  const alternates = { languages: hreflangAlternates(path) };
  return INDEXABLE_LOCALES.map((locale) => ({
    url: localizedUrl(path, locale),
    ...(lastModified ? { lastModified } : {}),
    changeFrequency,
    priority,
    alternates
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = getSupabaseClient();

  const [{ data: categories }, { data: products }, { data: posts }, { data: consultations }] = await Promise.all([
    supabase.from("categories").select("slug").eq("is_active", true),
    supabase.from("products").select("slug, updated_at").eq("is_active", true),
    supabase.from("blog_posts").select("slug, updated_at").eq("status", "published"),
    // Same filter as the /consultation/[slug] page: unpriced categories can't be booked and 404.
    supabase.from("consultation_categories").select("slug").eq("is_active", true).gt("price", 0)
  ]);

  const entries: MetadataRoute.Sitemap = [];

  const today = istDayStart();
  // Listing pages (homepage, /blog, categories) are left without a lastmod:
  // the newest active item's updated_at misses removals - a deleted or
  // deactivated product, an unpublished post - and nothing else records when
  // the listing itself last changed.
  const staticLastModified: Record<string, Date | undefined> = {
    "/horoscope": today
  };

  for (const { path, changeFrequency, priority } of STATIC_PATHS) {
    entries.push(...entriesForPath(path, staticLastModified[path], changeFrequency, priority));
  }

  for (const sign of SIGNS) {
    entries.push(...entriesForPath(`/horoscope/${sign.id}`, today, "daily", 0.7));
    entries.push(...entriesForPath(`/gemstone-recommendation/${sign.id}`, undefined, "monthly", 0.7));
  }

  for (const category of categories ?? []) {
    entries.push(...entriesForPath(`/${category.slug}`, undefined, "weekly", 0.8));
  }

  // Copy lives in code (lib/consultation-details.ts), so there's no reliable
  // per-page modified date to report.
  for (const consultation of consultations ?? []) {
    entries.push(...entriesForPath(`/consultation/${consultation.slug}`, undefined, "monthly", 0.8));
  }

  for (const product of products ?? []) {
    entries.push(
      ...entriesForPath(
        `/products/${product.slug}`,
        product.updated_at ? new Date(product.updated_at) : undefined,
        "weekly",
        0.7
      )
    );
  }

  for (const post of posts ?? []) {
    entries.push(...entriesForPath(`/blog/${post.slug}`, new Date(post.updated_at), "monthly", 0.7));
  }

  return entries;
}
