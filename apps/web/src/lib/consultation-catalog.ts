import type { ConsultationCategory, ConsultationGroupSlug } from "@astrokraft/db";

export interface ConsultationGroupMeta {
  slug: ConsultationGroupSlug;
  title: string;
  subtitle: string;
  badge: string;
}

export const CONSULTATION_GROUPS: ConsultationGroupMeta[] = [
  {
    slug: "astrology",
    title: "Astrology Consultations",
    subtitle: "Life Guidance through Vedic Astrology",
    badge: "✨"
  },
  {
    slug: "vastu",
    title: "Vastu Consultations (Online)",
    subtitle: "Harmonize your residential space or floor plan",
    badge: "🏡"
  },
  {
    slug: "business_vastu",
    title: "Business Vastu & Mentorship",
    subtitle: "Vastu + Strategy + Business Guidance",
    badge: "🏢"
  },
  {
    slug: "business_mentorship",
    title: "Business Mentorship (Job to Business)",
    subtitle: "Guidance for working professionals who want to start or grow their own business",
    badge: "💼"
  }
];

export interface CatalogOffering {
  slug: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  group_slug: ConsultationGroupSlug;
  image_url: string;
  price: number;
  sort_order: number;
}

export const CATALOG_CONSULTATION_OFFERINGS: CatalogOffering[] = [
  // 1. Astrology Consultations (7)
  {
    slug: "general-astrology",
    name: "General Astrology",
    icon: "☸️",
    color: "#2E185E",
    description: "Overall guidance for your key questions",
    group_slug: "astrology",
    image_url: "/images/consultations/general-astrology.jpg",
    price: 1000,
    sort_order: 0
  },
  {
    slug: "career-business",
    name: "Career & Business",
    icon: "💼",
    color: "#FCE7B0",
    description: "Growth, stability & the right direction",
    group_slug: "astrology",
    image_url: "/images/consultations/career-business.jpg",
    price: 1900,
    sort_order: 1
  },
  {
    slug: "finance-wealth",
    name: "Finance & Wealth",
    icon: "🪙",
    color: "#FBD5CC",
    description: "Wealth creation & financial prosperity",
    group_slug: "astrology",
    image_url: "/images/consultations/finance-wealth.jpg",
    price: 3700,
    sort_order: 2
  },
  {
    slug: "love-marriage",
    name: "Love & Marriage",
    icon: "💗",
    color: "#E4DBFA",
    description: "Relationship harmony & marital life guidance",
    group_slug: "astrology",
    image_url: "/images/consultations/love-marriage.jpg",
    price: 901,
    sort_order: 3
  },
  {
    slug: "matchmaking",
    name: "Matchmaking",
    icon: "💍",
    color: "#F5D0FE",
    description: "Birth chart matching for a compatible & harmonious alliance",
    group_slug: "astrology",
    image_url: "/images/consultations/matchmaking.jpg",
    price: 1500,
    sort_order: 4
  },
  {
    slug: "education-studies",
    name: "Education & Studies",
    icon: "🎓",
    color: "#D6ECFB",
    description: "Focus, direction & success in education",
    group_slug: "astrology",
    image_url: "/images/consultations/education-studies.jpg",
    price: 640,
    sort_order: 5
  },
  {
    slug: "complete-life-analysis",
    name: "Complete Life Analysis",
    icon: "🪷",
    color: "#FDE68A",
    description: "Career, wealth, relationships, health & major life phases (detailed report)",
    group_slug: "astrology",
    image_url: "/images/consultations/complete-life-analysis.jpg",
    price: 4900,
    sort_order: 6
  },

  // 2. Vastu Consultations (Online) (2)
  {
    slug: "home-vastu-consultation",
    name: "Home Vastu Consultation",
    icon: "🏡",
    color: "#FEF3C7",
    description: "For house, flat & residential spaces (existing property)",
    group_slug: "vastu",
    image_url: "/images/consultations/home-vastu.jpg",
    price: 3000,
    sort_order: 10
  },
  {
    slug: "flat-vastu-analysis",
    name: "Flat Vastu Analysis",
    icon: "📐",
    color: "#DBEAFE",
    description: "Online floor plan & drawing check for new purchase or construction",
    group_slug: "vastu",
    image_url: "/images/consultations/flat-vastu.jpg",
    price: 3000,
    sort_order: 11
  },

  // 3. Business Vastu & Mentorship (3)
  {
    slug: "business-essential-plan",
    name: "Business Essential Plan",
    icon: "🏪",
    color: "#EDE9FE",
    description: "For small businesses, shops & new entrepreneurs",
    group_slug: "business_vastu",
    image_url: "/images/consultations/business-essential.jpg",
    price: 25000,
    sort_order: 20
  },
  {
    slug: "business-growth-plan",
    name: "Business Growth Plan",
    icon: "📈",
    color: "#EDE9FE",
    description: "For established businesses seeking expansion",
    group_slug: "business_vastu",
    image_url: "/images/consultations/business-growth.jpg",
    price: 50000,
    sort_order: 21
  },
  {
    slug: "business-elite-plan",
    name: "Business Elite Plan",
    icon: "💎",
    color: "#FEF3C7",
    description: "For business leaders & ambitious enterprises",
    group_slug: "business_vastu",
    image_url: "/images/consultations/business-elite.jpg",
    price: 100000,
    sort_order: 22
  },

  // 4. Business Mentorship (Job to Business) (3)
  {
    slug: "job-to-business-transition",
    name: "Job to Business Transition",
    icon: "🚀",
    color: "#F3E8FF",
    description: "Structured roadmap for working professionals transitioning into their own business",
    group_slug: "business_mentorship",
    image_url: "/images/consultations/career-business.jpg",
    price: 2999,
    sort_order: 30
  },
  {
    slug: "business-idea-startup-guidance",
    name: "Business Idea & Startup Guidance",
    icon: "💡",
    color: "#F3E8FF",
    description: "Clarity on business model validation, niche selection & early startup execution",
    group_slug: "business_mentorship",
    image_url: "/images/consultations/business-essential.jpg",
    price: 4999,
    sort_order: 31
  },
  {
    slug: "one-to-one-business-strategy",
    name: "One-to-One Business Strategy",
    icon: "🧭",
    color: "#F3E8FF",
    description: "Deep-dive personal strategy session for scaling, positioning & decision-making",
    group_slug: "business_mentorship",
    image_url: "/images/consultations/business-growth.jpg",
    price: 9999,
    sort_order: 32
  }
];

const CATALOG_BY_SLUG = new Map(CATALOG_CONSULTATION_OFFERINGS.map((o) => [o.slug, o]));

const EXTRA_FALLBACK_BY_SLUG: Record<string, { group_slug: ConsultationGroupSlug; description: string; image_url: string }> = {
  "health-well-being": {
    group_slug: "astrology",
    description: "Vedic planetary insights for vitality & balance",
    image_url: "/images/consultations/complete-life-analysis.jpg"
  },
  "kundli-guidance": {
    group_slug: "astrology",
    description: "In-depth birth chart reading & dasha analysis",
    image_url: "/images/consultations/general-astrology.jpg"
  }
};

export interface EnrichedConsultationCategory extends ConsultationCategory {
  resolvedGroup: ConsultationGroupSlug;
  resolvedDescription: string | null;
  resolvedImageUrl: string | null;
}

export function enrichConsultationCategory(category: ConsultationCategory): EnrichedConsultationCategory {
  const catalog = CATALOG_BY_SLUG.get(category.slug);
  const extra = EXTRA_FALLBACK_BY_SLUG[category.slug];
  const rawGroup = category.group_slug;
  const resolvedGroup: ConsultationGroupSlug =
    rawGroup === "vastu" || rawGroup === "business_vastu" || rawGroup === "business_mentorship" || rawGroup === "astrology"
      ? rawGroup
      : catalog?.group_slug ?? extra?.group_slug ?? "astrology";

  return {
    ...category,
    resolvedGroup,
    resolvedDescription: category.description ?? catalog?.description ?? extra?.description ?? null,
    resolvedImageUrl: category.image_url ?? catalog?.image_url ?? extra?.image_url ?? null
  };
}

/**
 * Merges live Supabase `consultation_categories` rows with the full 15-item
 * catalog so all 4 consultation sections (Astrology, Vastu, Business Vastu,
 * Business Mentorship) always appear even before the DB migration is pushed.
 */
export function mergeConsultationCategories(dbCategories: ConsultationCategory[]): EnrichedConsultationCategory[] {
  const dbBySlug = new Map(dbCategories.map((c) => [c.slug, c]));
  const result: EnrichedConsultationCategory[] = [];

  for (const item of CATALOG_CONSULTATION_OFFERINGS) {
    const dbRow = dbBySlug.get(item.slug);
    if (dbRow) {
      result.push(
        enrichConsultationCategory({
          ...dbRow,
          description: dbRow.description ?? item.description,
          group_slug: dbRow.group_slug ?? item.group_slug,
          image_url: dbRow.image_url ?? item.image_url,
          price: dbRow.price ?? item.price
        })
      );
      dbBySlug.delete(item.slug);
    } else {
      result.push(
        enrichConsultationCategory({
          id: item.slug,
          name: item.name,
          slug: item.slug,
          icon: item.icon,
          color: item.color,
          description: item.description,
          group_slug: item.group_slug,
          image_url: item.image_url,
          price: item.price,
          sort_order: item.sort_order,
          is_active: true,
          created_at: ""
        })
      );
    }
  }

  // Include any additional active DB categories (e.g. Health & Well-Being, Kundli Guidance)
  for (const remaining of dbBySlug.values()) {
    result.push(enrichConsultationCategory(remaining));
  }

  return result.sort((a, b) => a.sort_order - b.sort_order);
}

export function formatConsultationPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN")}`;
}

export const CORPORATE_ADVISORY = {
  title: "Corporate & Signature Advisory",
  description: "For factories, hotels, commercial complexes, large showrooms & corporate projects.",
  imageUrl: "/images/consultations/corporate-advisory.jpg",
  whatsappNumber: "916001730761",
  displayPhone: "+91 60017 30761",
  whatsappUrl:
    "https://wa.me/916001730761?text=Hello%20AstroKraft%2C%20I%20would%20like%20to%20enquire%20about%20Corporate%20%26%20Signature%20Advisory."
};

export const WHY_CHOOSE_ASTROWORLD_ITEMS = [
  { icon: "📄", label: "Detailed Report (PDF)*" },
  { icon: "📅", label: "Flexible Scheduling" },
  { icon: "🎥", label: "Video Call / Online Consultation" },
  { icon: "🔒", label: "Confidential & Professional" },
  { icon: "🎧", label: "Post-Consultation Support*" }
] as const;
