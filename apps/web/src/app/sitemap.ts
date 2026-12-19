import type { MetadataRoute } from "next";
import { getSupabaseClient } from "@/lib/supabase";
import { localizedUrl, hreflangAlternates } from "@/lib/seo";
import { INDEXABLE_LOCALES } from "@/lib/locales";
import { SIGNS } from "@/lib/astro/core";

export const revalidate = 3600;

const STATIC_PATHS: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/consultation", changeFrequency: "weekly", priority: 0.9 },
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

function latest(dates: (string | null | undefined)[]): Date | undefined {
  const times = dates.filter((d): d is string => !!d).map((d) => new Date(d).getTime()).filter((t) => !Number.isNaN(t));
  return times.length ? new Date(Math.max(...times)) : undefined;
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

  const [{ data: categories }, { data: products }, { data: posts }] = await Promise.all([
    supabase.from("categories").select("id, slug").eq("is_active", true),
    supabase.from("products").select("slug, updated_at, category_id").eq("is_active", true),
    supabase.from("blog_posts").select("slug, updated_at").eq("status", "published")
  ]);

  const entries: MetadataRoute.Sitemap = [];

  const today = istDayStart();
  const newestPost = latest((posts ?? []).map((p) => p.updated_at));
  const staticLastModified: Record<string, Date | undefined> = {
    // The homepage is built from the catalog and latest posts.
    "/": latest([...(products ?? []).map((p) => p.updated_at), ...(posts ?? []).map((p) => p.updated_at)]),
    "/horoscope": today,
    "/blog": newestPost
  };

  for (const { path, changeFrequency, priority } of STATIC_PATHS) {
    entries.push(...entriesForPath(path, staticLastModified[path], changeFrequency, priority));
  }

  for (const sign of SIGNS) {
    entries.push(...entriesForPath(`/horoscope/${sign.id}`, today, "daily", 0.7));
    entries.push(...entriesForPath(`/gemstone-recommendation/${sign.id}`, undefined, "monthly", 0.7));
  }

  for (const category of categories ?? []) {
    const newestProduct = latest((products ?? []).filter((p) => p.category_id === category.id).map((p) => p.updated_at));
    entries.push(...entriesForPath(`/${category.slug}`, newestProduct, "weekly", 0.8));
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
