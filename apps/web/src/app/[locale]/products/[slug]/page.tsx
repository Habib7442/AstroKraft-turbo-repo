import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { Product, ProductVariant } from "@astrokraft/db";
import { getSupabaseClient, getSupabaseAdminClient } from "@/lib/supabase";
import { isValidLocale } from "@/lib/locales";
import { TierSelector } from "@/components/tier-selector";
import { ProductReviews, type ReviewRow } from "@/components/product-reviews";
import { breadcrumbSchema, constructMetadata, productSchema, serviceSchema, toJsonLdString } from "@/lib/seo";

// 5 min rather than 1 min - see [locale]/page.tsx for the same reasoning
// (repeated crawl/bot traffic every 60-90s was hitting this just past the
// old 1-minute cache expiry almost every time, re-running the product +
// reviews queries on nearly every visit instead of serving from cache).
export const revalidate = 300;

interface ProductDetail extends Product {
  categories: { name: string; slug: string } | null;
  product_variants: ProductVariant[];
}

/** Consultation / planning categories sell a service, not a shippable product. */
function isServiceCategory(categorySlug?: string | null): boolean {
  return !!categorySlug && /consultation|planning/.test(categorySlug);
}

const CATEGORY_PHRASES: Record<string, string> = {
  "vedic-gemstones": "a lab-certified Vedic astrology gemstone",
  rudraksha: "an authentic Rudraksha",
  "crystal-bracelets": "a natural crystal bracelet",
  "vastu-home-care-products": "a Vastu product for the home"
};

/**
 * English summary for meta/schema descriptions. The admin `subtitle` is
 * often just the Hindi name (e.g. "पन्ना"), which made a poor meta
 * description on an English page - so prefer the real description, then
 * fall back to a category-aware template that still names the subtitle.
 */
function productSummary(product: ProductDetail): string {
  const description = product.description?.trim();
  if (description) {
    return description.length > 155 ? `${description.slice(0, 152).trimEnd()}...` : description;
  }
  // Only a short native-script name ("पन्ना") reads well in brackets; English
  // marketing subtitles are left out of the template.
  const subtitle = product.subtitle?.trim() ?? "";
  const alias = subtitle && subtitle.length <= 40 && /[^\x00-\x7F]/.test(subtitle) ? ` (${subtitle})` : "";
  const categorySlug = product.categories?.slug ?? "";
  if (isServiceCategory(categorySlug)) {
    return `Book ${product.title}${alias} with AstroKraft's Vastu and Vedic astrology experts in Silchar, Assam - consultations available across India.`;
  }
  const phrase = CATEGORY_PHRASES[categorySlug] ?? "a Vedic spiritual product";
  const emi = product.emi_available ? ", EMI options" : "";
  return `Buy ${product.title}${alias}, ${phrase}, from AstroKraft, Silchar. Pan-India delivery, secure checkout${emi}.`;
}

async function getProduct(slug: string): Promise<ProductDetail | null> {
  const supabase = getSupabaseClient();
  const { data } = await supabase
    .from("products")
    .select("*, categories(name, slug), product_variants(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data as ProductDetail | null;
}

// `profiles` RLS only lets a user (or an admin) read their own row, so an
// anonymous/other-visitor page read via the anon-key client can never see
// another customer's full_name. Reviewer display names are still public,
// product-page-facing content (same as any storefront's review list), so
// this uses the service-role client server-side to read them — never
// exposed to the browser — and truncates to "First L." rather than the
// full legal name, which is what's actually shown.
function toDisplayName(fullName: string | null | undefined): string {
  const trimmed = fullName?.trim();
  if (!trimmed) return "AstroKraft Customer";
  const parts = trimmed.split(/\s+/);
  const first = parts[0];
  const lastInitial = parts.length > 1 ? ` ${parts[parts.length - 1][0].toUpperCase()}.` : "";
  return `${first}${lastInitial}`;
}

async function getApprovedReviews(productId: string): Promise<ReviewRow[]> {
  const supabase = getSupabaseAdminClient();
  const { data } = await supabase
    .from("reviews")
    .select("id, rating, comment, is_verified_buyer, created_at, profiles(full_name)")
    .eq("product_id", productId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  return (data ?? []).map((r: any) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    is_verified_buyer: r.is_verified_buyer,
    created_at: r.created_at,
    reviewerName: toDisplayName(r.profiles?.full_name)
  }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return constructMetadata({ title: "Product Not Found", path: `/products/${slug}`, locale: isValidLocale(locale) ? locale : "en", noIndex: true });
  }

  return constructMetadata({
    title: product.title,
    description: productSummary(product),
    path: `/products/${product.slug}`,
    locale: isValidLocale(locale) ? locale : "en",
    image: product.images?.[0]
  });
}

export default async function ProductDetailPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const typedProduct = await getProduct(slug);

  if (!typedProduct) {
    notFound();
  }

  const reviews = await getApprovedReviews(typedProduct.id);

  const variants = typedProduct.product_variants.filter((v) => v.quality);
  const prices = typedProduct.product_variants.map((v) => v.price).filter((p) => typeof p === "number");
  const inStock = typedProduct.product_variants.some((v) => v.stock > 0);

  const summary = productSummary(typedProduct);
  const lowPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const highPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const origins = Array.from(new Set(typedProduct.product_variants.map((v) => v.origin?.trim()).filter(Boolean)));
  const productPath = `/products/${typedProduct.slug}`;
  const category = typedProduct.categories;

  const schema = isServiceCategory(category?.slug)
    ? serviceSchema({
        name: typedProduct.title,
        description: summary,
        path: productPath,
        serviceType: category?.slug.includes("vastu") ? "Vastu Shastra consultation" : "Vedic astrology consultation",
        image: typedProduct.images?.[0],
        priceINR: prices.length > 0 ? lowPrice : undefined,
        highPriceINR: prices.length > 0 ? highPrice : undefined
      })
    : productSchema({
        name: typedProduct.title,
        description: summary,
        path: productPath,
        image: typedProduct.images?.[0],
        priceINR: lowPrice,
        highPriceINR: highPrice,
        offerCount: prices.length,
        availability: inStock ? "InStock" : "OutOfStock",
        // A single variant has one SKU that identifies the product; with tiers it's per-offer.
        sku: typedProduct.product_variants.length === 1 ? typedProduct.product_variants[0].sku : undefined,
        category: category?.name,
        properties: origins.length === 1 ? [{ name: "Origin", value: origins[0]! }] : [],
        ratingValue: typedProduct.rating,
        reviewCount: typedProduct.review_count
      });

  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    ...(category ? [{ name: category.name, path: `/${category.slug}` }] : []),
    { name: typedProduct.title, path: productPath }
  ]);

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdString([schema, breadcrumbs]) }} />

      <div className="mx-auto w-full max-w-6xl px-6 pt-6">
        <Link href={`/${locale}`} className="text-xs font-semibold text-primary hover:underline">
          ← Back to home
        </Link>
      </div>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-6 py-8 lg:grid-cols-2 lg:py-12">
        <div className="space-y-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-surface-border bg-surface-tint">
            {typedProduct.images?.[0] ? (
              <Image
                src={typedProduct.images[0]}
                alt={typedProduct.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-5xl">💎</div>
            )}
            {typedProduct.is_featured ? (
              <span className="absolute right-3 top-3 rounded-full bg-saffron px-3 py-1 text-xs font-bold uppercase tracking-wide text-foreground shadow-sm">
                Bestseller
              </span>
            ) : null}
          </div>

          {typedProduct.images && typedProduct.images.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto">
              {typedProduct.images.map((src, idx) => (
                <div key={idx} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-surface-border">
                  <Image src={src} alt={`${typedProduct.title} ${idx + 1}`} fill sizes="64px" className="object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          {typedProduct.categories?.name ? (
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">{typedProduct.categories.name}</span>
          ) : null}

          <div>
            <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">{typedProduct.title}</h1>
            {typedProduct.subtitle ? <p className="mt-1 text-base text-ink-body">{typedProduct.subtitle}</p> : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1 text-sm text-ink-muted">
              {typedProduct.review_count > 0 ? (
                <>
                  <span className="text-gold">★</span> {typedProduct.rating} ({typedProduct.review_count} reviews)
                </>
              ) : (
                "No reviews yet"
              )}
            </span>
            {typedProduct.emi_available ? (
              <span className="whitespace-nowrap rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                EMI Available
              </span>
            ) : null}
          </div>

          {typedProduct.description ? (
            <p className="text-sm leading-relaxed text-ink-body">{typedProduct.description}</p>
          ) : null}

          <TierSelector variants={variants} product={typedProduct} />
        </div>
      </div>

      <ProductReviews
        productId={typedProduct.id}
        reviews={reviews}
        averageRating={typedProduct.rating}
        reviewCount={typedProduct.review_count}
      />
    </main>
  );
}
