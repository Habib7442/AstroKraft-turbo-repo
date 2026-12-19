/**
 * seo.ts — Centralized SEO & metadata configuration for AstroKraft
 * ------------------------------------------------------------------
 * Import `constructMetadata()` in any `page.tsx`/`layout.tsx` to emit
 * Next.js Metadata (title, description, OG, Twitter, canonical, hreflang).
 * Import the JSON-LD builders and render them via a
 * <script type="application/ld+json"> tag on the relevant page.
 */

import type { Metadata, Viewport } from "next";
import { INDEXABLE_LOCALES, type Locale } from "@/lib/locales";

/* ============================================================================
 * 1. CORE SITE CONSTANTS
 * ==========================================================================*/

export const SITE = {
  name: "AstroKraft",
  legalName: "AstroKraft",
  /** Production origin — no trailing slash. */
  url: "https://www.astrokraft.online",
  title: "AstroKraft — Vedic Astrology & Gemstone Marketplace",
  description: "Authentic Vedic astrology services, lab-certified gemstones, Rudraksha, and Vastu solutions in Silchar.",
  /** Default share image (1200×630). */
  ogImage: "/og_image.jpg",
  themeColor: "#5B21B6",
  contact: {
    phone: "+916001730761",
    phoneDisplay: "+91 6001730761",
    email: "vastubipra@gmail.com",
    address: {
      street: "Rangirkhari",
      locality: "Silchar",
      region: "Cachar, Barak Valley, Assam",
      postalCode: "788005",
      country: "IN",
      display: "Rangirkhari, Silchar, Cachar, Barak Valley, Assam 788005",
      /** Short form for footers and cards. */
      short: "Rangirkhari, Silchar, Assam 788005"
    },
    /** Google Business Profile on Maps (place CID - stable, unlike the share short link). */
    mapsUrl: "https://www.google.com/maps?cid=7781381489248803183",
    /** Store location, from the Business Profile pin. */
    geo: { latitude: 24.811681, longitude: 92.795434 },
    whatsappUrl: "https://wa.me/916001730761"
  },
  /** Store opening hours (IST) - shown on /contact, the footer and the Silchar page, and in LocalBusiness schema. */
  hours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "10:00",
    closes: "20:00",
    display: "Monday – Saturday, 10:00 AM – 8:00 PM IST (closed Sunday)"
  },
  business: {
    udyamNumber: "UDYAM-AS-05-0058234",
    shopEstablishmentNumber: "SHE/2026/XG17769679846279K"
  },
  /**
   * Official profiles (Google Business Profile, Instagram, Facebook, YouTube,
   * LinkedIn, Justdial...). Emitted as `sameAs` on the Organization and
   * LocalBusiness schema so AI engines can tie the site to the same entity
   * elsewhere. Add each URL here once the profile is live; an empty list
   * emits no `sameAs` at all.
   */
  sameAs: ["https://www.google.com/maps?cid=7781381489248803183"] as readonly string[],
  /** Policy facts mirrored into Offer schema - keep in step with /shipping-policy and /refund-policy. */
  policies: {
    handlingDays: { min: 1, max: 2 },
    transitDays: { min: 3, max: 8 },
    returnDays: 3
  }
} as const;

export const DEFAULT_LOCALE: Locale = "en";


const OG_LOCALE: Record<Locale, string> = {
  en: "en_IN",
  bn: "bn_IN"
};

/* ============================================================================
 * 2. URL / hreflang HELPERS
 * ==========================================================================*/

/** Build a localized absolute URL for a given path + locale. */
export function localizedUrl(path = "/", locale: Locale = DEFAULT_LOCALE): string {
  const clean = path === "/" ? "" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return `${SITE.url}/${locale}${clean}`;
}

/** languages map for Next.js `alternates.languages` (+ x-default). */
export function hreflangAlternates(path = "/"): Record<string, string> {
  const langs: Record<string, string> = {};
  for (const locale of INDEXABLE_LOCALES) langs[locale] = localizedUrl(path, locale);
  langs["x-default"] = localizedUrl(path, DEFAULT_LOCALE);
  return langs;
}

function absoluteUrl(image?: string): string {
  const fallback = image || SITE.ogImage;
  return fallback.startsWith("http") ? fallback : `${SITE.url}${fallback.startsWith("/") ? "" : "/"}${fallback}`;
}

/* ============================================================================
 * 3. METADATA BUILDER  (the main helper for every page/layout)
 * ==========================================================================*/

export interface BuildMetaInput {
  title?: string;
  description?: string;
  /** Path WITHOUT locale prefix or origin, e.g. "/vedic-gemstones". */
  path?: string;
  locale?: Locale;
  /** Absolute or root-relative OG image. Defaults to SITE.ogImage. */
  image?: string;
  /** Keywords to merge with site defaults. */
  keywords?: readonly string[];
  /** Set true on cart/account pages you don't want indexed. */
  noIndex?: boolean;
  /** OG image alt text. Defaults to the page title. */
  imageAlt?: string;
  /**
   * Pixel size of `image`. Defaults to the 1200×630 site OG image; pass null
   * for an uploaded image of unknown size (e.g. a blog cover) so crawlers
   * read the real dimensions instead of a wrong hint.
   */
  imageSize?: { width: number; height: number } | null;
  /** Emits og:type=article with its article:* tags (blog posts). */
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    authors?: string[];
    tags?: string[];
  };
  /**
   * Only the root layout should pass this. It establishes the
   * `{ default, template }` title pair that every page without its own
   * title inherits. Page-level calls must leave this false — otherwise
   * Next.js applies the template a second time on top of the default,
   * producing a duplicated title like "AstroKraft — X • AstroKraft".
   */
  root?: boolean;
}

/**
 * constructMetadata — returns a Next.js `Metadata` object.
 * Pages that pass `title` get an absolute "Title • AstroKraft" string.
 * Pages that don't pass `title` inherit the root layout's default
 * unchanged (no `title` key is set here at all).
 */
export function constructMetadata(input: BuildMetaInput = {}): Metadata {
  const {
    title,
    description = SITE.description,
    path = "/",
    locale = DEFAULT_LOCALE,
    image = SITE.ogImage,
    keywords = [],
    noIndex = false,
    root = false,
    imageAlt,
    imageSize = { width: 1200, height: 630 },
    article
  } = input;

  // A non-indexable locale's page canonicalizes to its default-locale twin
  // so any /bn URL that does get crawled consolidates onto /en instead of
  // competing with it as a duplicate.
  const canonical = localizedUrl(path, INDEXABLE_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE);
  const ogImage = absoluteUrl(image);
  // Admin-entered titles (e.g. a blog post's seo_title) sometimes already end
  // in "| AstroKraft"; strip it so the suffix below isn't doubled.
  const bareTitle = title?.replace(/\s*[|•–—-]\s*astrokraft\s*$/i, "").trim();
  const fullTitle = bareTitle ? `${bareTitle} • ${SITE.name}` : SITE.title;
  // Only page-specific keywords: the old site-wide list repeated the same
  // Silchar/gemstone terms on every page, including unrelated tools.
  const mergedKeywords = Array.from(new Set(keywords));

  const titleField: Metadata["title"] = root
    ? { default: SITE.title, template: `%s • ${SITE.name}` }
    : bareTitle
      ? { absolute: fullTitle }
      : undefined;

  return {
    metadataBase: new URL(SITE.url),
    ...(titleField ? { title: titleField } : {}),
    description,
    ...(mergedKeywords.length ? { keywords: mergedKeywords } : {}),
    applicationName: SITE.name,
    authors: [{ name: SITE.name }],
    creator: SITE.name,
    publisher: SITE.name,
    alternates: {
      canonical,
      languages: hreflangAlternates(path)
    },
    openGraph: {
      ...(article ? { type: "article" as const, ...article } : { type: "website" as const }),
      siteName: SITE.name,
      title: fullTitle,
      description,
      url: canonical,
      locale: OG_LOCALE[locale],
      alternateLocale: INDEXABLE_LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: ogImage, ...(imageSize ?? {}), alt: imageAlt ?? fullTitle }]
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage]
    },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 }
        },
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" }
      ],
      apple: "/apple-touch-icon.png"
    },
    manifest: "/site.webmanifest",
    category: "shopping",
    // Google Search Console's HTML-tag verification method — set
    // GOOGLE_SITE_VERIFICATION to the content value Search Console gives you
    // (Settings > Ownership verification > HTML tag). Only needs to render
    // once; root layout's metadata is inherited by every page.
    ...(root && process.env.GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
      : {})
  };
}

/** Root `viewport` export (Next.js separates viewport/themeColor from metadata). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: SITE.themeColor
};

/* ============================================================================
 * 4. JSON-LD STRUCTURED DATA BUILDERS
 *    Render via: <script type="application/ld+json"
 *      dangerouslySetInnerHTML={{ __html: toJsonLdString(schema) }} />
 * ==========================================================================*/

// Plain JSON.stringify does not escape "<" — a schema value containing a
// literal "</script>" (e.g. an admin-entered product description) would
// close this script tag early and let whatever follows in the HTML run as
// a real, executable inline script. Escaping "<"/">"/"&" as JS unicode
// escapes neutralizes that without changing the JSON value once parsed
// (these are the same characters JSON.stringify would happily leave raw).
export function toJsonLdString(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

const ORG_ID = `${SITE.url}/#organization`;
const WEBSITE_ID = `${SITE.url}/#website`;

const LOCAL_BUSINESS_ID = `${SITE.url}/#localbusiness`;

function postalAddress() {
  return {
    "@type": "PostalAddress",
    streetAddress: SITE.contact.address.street,
    addressLocality: SITE.contact.address.locality,
    addressRegion: "Assam",
    postalCode: SITE.contact.address.postalCode,
    addressCountry: SITE.contact.address.country
  };
}

function sameAsField() {
  return SITE.sameAs.length ? { sameAs: [...SITE.sameAs] } : {};
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "OnlineStore"],
    "@id": ORG_ID,
    name: SITE.name,
    legalName: SITE.legalName,
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    description: SITE.description,
    email: SITE.contact.email,
    telephone: SITE.contact.phone,
    address: postalAddress(),
    areaServed: { "@type": "Country", name: "India" },
    identifier: {
      "@type": "PropertyValue",
      propertyID: "Udyam Registration Number",
      value: SITE.business.udyamNumber
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: SITE.contact.phone,
      email: SITE.contact.email,
      areaServed: "IN",
      availableLanguage: ["en", "bn", "hi"]
    },
    ...sameAsField()
  };
}

/**
 * The physical Silchar business behind the store - lets local and AI search
 * answer "astrologer / Vastu consultant / gemstone shop in Silchar" with this
 * entity. Geo coordinates are deliberately omitted until confirmed; add
 * them here rather than guessing.
 */
export function localBusinessSchema() {
  const { days, opens, closes } = SITE.hours;
  return {
    "@context": "https://schema.org",
    "@type": ["Store", "ProfessionalService"],
    "@id": LOCAL_BUSINESS_ID,
    name: SITE.name,
    url: localizedUrl("/"),
    image: absoluteUrl(SITE.ogImage),
    logo: `${SITE.url}/logo.png`,
    description: SITE.description,
    telephone: SITE.contact.phone,
    email: SITE.contact.email,
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "UPI, Credit Card, Debit Card, Net Banking, EMI",
    address: postalAddress(),
    hasMap: SITE.contact.mapsUrl,
    geo: { "@type": "GeoCoordinates", ...SITE.contact.geo },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: [...days], opens, closes }],
    areaServed: [
      { "@type": "City", name: "Silchar" },
      { "@type": "City", name: "Karimganj" },
      { "@type": "City", name: "Hailakandi" },
      { "@type": "AdministrativeArea", name: "Barak Valley, Assam" },
      { "@type": "Country", name: "India" }
    ],
    knowsAbout: ["Vedic astrology", "Vastu Shastra", "Gemstones", "Rudraksha", "Puja and purohit services"],
    parentOrganization: { "@id": ORG_ID },
    ...sameAsField()
  };
}

/** WebSite + Sitelinks Search Box. */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE.url,
    name: SITE.name,
    description: SITE.description,
    publisher: { "@id": ORG_ID },
    inLanguage: INDEXABLE_LOCALES
  };
}

/** Product schema for the certified gemstone store — render on product detail pages. */
export interface ProductSchemaInput {
  name: string;
  description: string;
  path: string;
  image?: string;
  /** Lowest variant price. */
  priceINR: number;
  availability?: "InStock" | "OutOfStock" | "PreOrder";
  sku?: string;
  category?: string;
  /** Spec rows such as Origin or Weight, emitted as PropertyValue entries. */
  properties?: { name: string; value: string }[];
  ratingValue?: number;
  reviewCount?: number;
}

/** Shipping + returns for physical goods, from SITE.policies (Google merchant-listing fields). */
function physicalOfferExtras() {
  const { handlingDays, transitDays, returnDays } = SITE.policies;
  return {
    shippingDetails: {
      "@type": "OfferShippingDetails",
      // No shipping fee is charged at checkout today; update if that changes.
      shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "INR" },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: handlingDays.min, maxValue: handlingDays.max, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: transitDays.min, maxValue: transitDays.max, unitCode: "DAY" }
      }
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "IN",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: returnDays,
      returnMethod: "https://schema.org/ReturnByMail",
      merchantReturnLink: localizedUrl("/refund-policy")
    }
  };
}

export function productSchema(p: ProductSchemaInput) {
  const availability = `https://schema.org/${p.availability ?? "InStock"}`;
  // A single Offer even when tiers differ in price: Google's merchant listings
  // reject AggregateOffer (meant for multi-seller listings). Per-tier Offers
  // need each variant marked up as its own Product first.
  const offers = {
    "@type": "Offer",
    url: localizedUrl(p.path),
    priceCurrency: "INR",
    price: p.priceINR.toFixed(2),
    availability: `https://schema.org/${p.availability ?? "InStock"}`,
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": ORG_ID },
    ...physicalOfferExtras()
  };

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: [absoluteUrl(p.image)],
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.category ? { category: p.category } : {}),
    brand: { "@type": "Brand", name: SITE.name },
    ...(p.properties?.length
      ? { additionalProperty: p.properties.map((prop) => ({ "@type": "PropertyValue", name: prop.name, value: prop.value })) }
      : {}),
    offers,
    ...(p.ratingValue && p.reviewCount
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingValue, reviewCount: p.reviewCount } }
      : {})
  };
}

/** Service schema - consultations sold through the catalog or the booking pages. */
export interface ServiceSchemaInput {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  image?: string;
  priceINR?: number;
  highPriceINR?: number;
}
export function serviceSchema(s: ServiceSchemaInput) {
  const ranged = s.priceINR !== undefined && s.highPriceINR !== undefined && s.highPriceINR > s.priceINR;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    serviceType: s.serviceType,
    url: localizedUrl(s.path),
    ...(s.image ? { image: absoluteUrl(s.image) } : {}),
    provider: { "@id": LOCAL_BUSINESS_ID },
    areaServed: { "@type": "Country", name: "India" },
    ...(s.priceINR !== undefined
      ? {
          offers: ranged
            ? { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: s.priceINR.toFixed(2), highPrice: s.highPriceINR!.toFixed(2), url: localizedUrl(s.path) }
            : { "@type": "Offer", priceCurrency: "INR", price: s.priceINR.toFixed(2), url: localizedUrl(s.path) }
        }
      : {})
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** FAQPage schema - render inline on any page with a visible Q&A section. */
export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer }
    }))
  };
}

/** WebApplication schema for a free interactive tool (kundli, gemstone finder, etc). */
export function webApplicationSchema(input: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: input.name,
    description: input.description,
    url: localizedUrl(input.path),
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" }
  };
}

/** BreadcrumbList - `items` are [name, path-without-locale] pairs, home first. */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: localizedUrl(item.path)
    }))
  };
}

export interface BlogPostingSchemaInput {
  title: string;
  description: string;
  path: string;
  image: string;
  imageAlt: string;
  authorName: string;
  datePublished: string;
  dateModified: string;
  wordCount: number;
  keywords: string[];
  /** Section headings - lets AI answer engines map the article's structure. */
  articleSection: string[];
}

/** BlogPosting schema for /blog/[slug]. */
export function blogPostingSchema(p: BlogPostingSchemaInput) {
  const url = localizedUrl(p.path);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: p.title.slice(0, 110),
    description: p.description,
    image: { "@type": "ImageObject", url: absoluteUrl(p.image), caption: p.imageAlt },
    datePublished: p.datePublished,
    dateModified: p.dateModified,
    // Case-insensitive: posts stored with author "Astrokraft" are the brand,
    // not a person - emitting them as a Person invents a fake author.
    author:
      p.authorName.trim().toLowerCase() === SITE.name.toLowerCase()
        ? { "@id": ORG_ID }
        : { "@type": "Person", name: p.authorName, worksFor: { "@id": ORG_ID } },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": `${localizedUrl("/blog")}#blog` },
    inLanguage: "en-IN",
    wordCount: p.wordCount,
    ...(p.keywords.length ? { keywords: p.keywords.join(", ") } : {}),
    ...(p.articleSection.length ? { articleSection: p.articleSection } : {})
  };
}

/** Blog schema for the /blog index, listing its posts. */
export function blogSchema(posts: { title: string; path: string; datePublished: string; image: string }[]) {
  const url = localizedUrl("/blog");
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${url}#blog`,
    url,
    name: `${SITE.name} Blog`,
    description: "Guides on Vedic astrology, gemstones, Rudraksha and Vastu from the AstroKraft team in Silchar.",
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title.slice(0, 110),
      url: localizedUrl(post.path),
      datePublished: post.datePublished,
      image: absoluteUrl(post.image)
    }))
  };
}

/** Convenience: combine the global graph for the root layout. */
export function globalJsonLd() {
  return [organizationSchema(), localBusinessSchema(), websiteSchema()];
}
