import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ConsultationCategory } from "@astrokraft/db";
import { getSupabaseClient } from "@/lib/supabase";
import { isValidLocale } from "@/lib/locales";
import {
  CONSULTATION_GROUPS,
  enrichConsultationCategory,
  formatConsultationPrice,
  type EnrichedConsultationCategory
} from "@/lib/consultation-catalog";
import { CONSULTATION_DETAILS, WHAT_YOU_NEED, howItWorks, sharedConsultationFaqs } from "@/lib/consultation-details";
import { breadcrumbSchema, constructMetadata, faqSchema, serviceSchema, toJsonLdString } from "@/lib/seo";

// Public, indexable detail page for one consultation. The booking flow
// (/consultation?category=...) signs the visitor in before it shows anything,
// so without this page a visitor - or a search/AI crawler - never saw more
// than a card title and price. Sign-in now happens only after "Book Now".
export const revalidate = 300;

// Deliberately no generateStaticParams: [locale]/layout.tsx sets
// dynamicParams = false for every segment below it, so listing slugs at
// build time would 404 any consultation that exists only in the database
// (e.g. Health & Well-Being) or is added after a deploy. Same as blog/[slug].

interface AstrologerRow {
  id: string;
  name: string;
  photo_url: string | null;
  bio: string | null;
  experience_years: number | null;
  languages: string[] | null;
}

// Same rule as the /consultation grid: a category with no price can't be
// booked (create-consultation-order rejects it), so it gets no page either.
async function getConsultation(slug: string): Promise<EnrichedConsultationCategory | null> {
  const supabase = getSupabaseClient();
  const { data } = await supabase
    .from("consultation_categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .gt("price", 0)
    .maybeSingle();
  return data ? enrichConsultationCategory(data as ConsultationCategory) : null;
}

async function getAstrologers(categoryId: string): Promise<AstrologerRow[]> {
  const supabase = getSupabaseClient();
  const { data } = await supabase
    .from("astrologers")
    .select("id, name, photo_url, bio, experience_years, languages, astrologer_categories!inner(category_id)")
    .eq("is_active", true)
    .eq("astrologer_categories.category_id", categoryId)
    .order("sort_order", { ascending: true });
  return (data ?? []) as AstrologerRow[];
}

async function getRelated(group: string, excludeSlug: string): Promise<EnrichedConsultationCategory[]> {
  const supabase = getSupabaseClient();
  const { data } = await supabase
    .from("consultation_categories")
    .select("*")
    .eq("is_active", true)
    .gt("price", 0)
    .neq("slug", excludeSlug)
    .order("sort_order", { ascending: true });
  return (data ?? [])
    .map((c) => enrichConsultationCategory(c as ConsultationCategory))
    .filter((c) => c.resolvedGroup === group)
    .slice(0, 3);
}

/**
 * "Career & Business" reads better as "Career & Business Consultation", but
 * names like "Home Vastu Consultation", "Flat Vastu Analysis" or "Business
 * Elite Plan" already say what they are - suffixing those doubled up
 * ("Home Vastu Consultation Consultation").
 */
function consultationTitle(name: string): string {
  return /\b(consultation|analysis|plan|guidance|strategy|transition)$/i.test(name.trim()) ? name : `${name} Consultation`;
}

function metaDescription(c: EnrichedConsultationCategory): string {
  const intro = CONSULTATION_DETAILS[c.slug]?.intro ?? c.resolvedDescription ?? `${c.name} consultation with AstroKraft.`;
  const price = c.price ? ` ${formatConsultationPrice(c.price)}, online.` : "";
  const text = `${intro}${price}`;
  return text.length > 160 ? `${intro.slice(0, 157).trimEnd()}...` : text;
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isValidLocale(locale) ? locale : "en";
  const consultation = await getConsultation(slug);

  if (!consultation) {
    return constructMetadata({ title: "Consultation Not Found", path: `/consultation/${slug}`, locale: loc, noIndex: true });
  }

  return constructMetadata({
    title: `${consultationTitle(consultation.name)}${consultation.price ? ` (${formatConsultationPrice(consultation.price)})` : ""}`,
    description: metaDescription(consultation),
    path: `/consultation/${consultation.slug}`,
    locale: loc,
    image: consultation.resolvedImageUrl ?? undefined
  });
}

export default async function ConsultationDetailPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const consultation = await getConsultation(slug);
  if (!consultation) notFound();

  const [astrologers, related] = await Promise.all([
    getAstrologers(consultation.id),
    getRelated(consultation.resolvedGroup, consultation.slug)
  ]);

  const detail = CONSULTATION_DETAILS[consultation.slug];
  const group = CONSULTATION_GROUPS.find((g) => g.slug === consultation.resolvedGroup);
  const priceLabel = consultation.price ? formatConsultationPrice(consultation.price) : null;
  const path = `/consultation/${consultation.slug}`;
  const bookHref = `/${locale}/consultation?category=${encodeURIComponent(consultation.slug)}`;
  const intro = detail?.intro ?? consultation.resolvedDescription ?? "";
  const faqs = [
    ...(detail?.faqs ?? []),
    ...sharedConsultationFaqs(consultationTitle(consultation.name), priceLabel, consultation.resolvedGroup)
  ];
  const steps = howItWorks(consultation.resolvedGroup);
  const title = consultationTitle(consultation.name);

  const jsonLd = [
    serviceSchema({
      name: title,
      description: intro || consultation.name,
      path,
      serviceType:
        consultation.resolvedGroup === "astrology"
          ? "Vedic astrology consultation"
          : consultation.resolvedGroup === "business_mentorship"
            ? "Business mentorship"
            : "Vastu Shastra consultation",
      image: consultation.resolvedImageUrl ?? undefined,
      priceINR: consultation.price || undefined
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Book a Consultation", path: "/consultation" },
      { name: consultation.name, path }
    ]),
    faqSchema(faqs)
  ];

  const bookButton = (
    <Link
      href={bookHref}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E8973A] to-[#C9A24B] px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-[#1C1233] shadow-md transition-transform hover:scale-[1.02]"
    >
      Book Now{priceLabel ? ` · ${priceLabel}` : ""} <span aria-hidden="true">→</span>
    </Link>
  );

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdString(jsonLd) }} />

      <div className="mx-auto w-full max-w-6xl px-6 pt-6">
        <nav aria-label="Breadcrumb" className="text-xs text-ink-muted">
          <Link href={`/${locale}`} className="hover:text-primary hover:underline">
            Home
          </Link>
          <span className="mx-1.5">›</span>
          <Link href={`/${locale}/consultation`} className="hover:text-primary hover:underline">
            Consultations
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-ink-body">{consultation.name}</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-6 py-6">
        <div className="overflow-hidden rounded-2xl border border-[#C9A24B]/35 bg-gradient-to-b from-[#2E165D] via-[#221A3D] to-[#1A1230] shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="relative aspect-[4/3] w-full md:aspect-auto md:min-h-[320px]">
              {consultation.resolvedImageUrl ? (
                <Image
                  src={consultation.resolvedImageUrl}
                  alt={title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-6xl">{consultation.icon || "✨"}</div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#221A3D]/70 to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#221A3D]/60" />
            </div>

            <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
              {group ? (
                <span className="w-fit rounded-full border border-[#C9A24B]/40 bg-[#C9A24B]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#F4D078]">
                  {group.title}
                </span>
              ) : null}
              <h1 className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
                {title}
              </h1>
              {consultation.resolvedDescription ? (
                <p className="text-base text-[#D8D1EC]">{consultation.resolvedDescription}</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {bookButton}
                <span className="text-xs text-[#B9B0D6]">Online video consultation · Secure payment</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-6 pb-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-8">
          {intro ? (
            <section>
              <h2 className="font-serif text-xl font-bold text-foreground">About this consultation</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-body sm:text-base">{intro}</p>
            </section>
          ) : null}

          {detail?.covers.length ? (
            <section>
              <h2 className="font-serif text-xl font-bold text-foreground">What the consultation covers</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {detail.covers.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-body">
                    <span aria-hidden="true" className="mt-0.5 text-gold">✦</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {detail?.idealFor.length ? (
            <section>
              <h2 className="font-serif text-xl font-bold text-foreground">Who it is for</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {detail.idealFor.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-body">
                    <span aria-hidden="true" className="mt-0.5 text-primary">●</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <h2 className="font-serif text-xl font-bold text-foreground">How it works</h2>
            <ol className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-xl border border-surface-border bg-white p-4">
                  <span className="text-xs font-bold uppercase tracking-wide text-gold">Step {index + 1}</span>
                  <h3 className="mt-1 text-sm font-bold text-foreground">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-body">{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-foreground">What you need</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-body">{WHAT_YOU_NEED[consultation.resolvedGroup]}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-foreground">Frequently asked questions</h2>
            <div className="mt-3 flex flex-col gap-3">
              {faqs.map((faq) => (
                <div key={faq.question} className="rounded-xl border border-surface-border bg-white p-4">
                  <h3 className="text-sm font-bold text-foreground">{faq.question}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-body">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {detail?.caution ? (
            <p className="rounded-xl border border-saffron/40 bg-saffron/10 p-4 text-xs leading-relaxed text-ink-body">
              <strong className="text-foreground">Please note:</strong> {detail.caution}
            </p>
          ) : null}
          <p className="text-[11px] leading-relaxed text-ink-muted">
            Scope, duration and report details may vary by plan. Consultations provide guidance and insights based on
            traditional practice; results vary from person to person.
          </p>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-surface-border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Consultation fee</p>
            <p className="mt-1 font-serif text-3xl font-bold text-gold">{priceLabel ?? "On request"}</p>
            <ul className="mt-3 flex flex-col gap-1.5 text-xs text-ink-body">
              <li>✓ Online video consultation</li>
              <li>✓ Verified astrologer or Vastu specialist</li>
              <li>✓ Flexible scheduling</li>
              <li>✓ Secure payment via Razorpay</li>
            </ul>
            <div className="mt-4 [&>a]:w-full">{bookButton}</div>
          </div>

          {astrologers.length > 0 ? (
            <div className="rounded-2xl border border-surface-border bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-foreground">Specialists for this consultation</h2>
              <ul className="mt-3 flex flex-col gap-3">
                {astrologers.map((a) => (
                  <li key={a.id} className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-surface-tint">
                      {a.photo_url ? (
                        <Image src={a.photo_url} alt={a.name} fill sizes="44px" className="object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-lg">🙏</span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{a.name}</p>
                      <p className="text-xs text-ink-muted">
                        {[
                          a.experience_years ? `${a.experience_years}+ years experience` : null,
                          a.languages?.length ? a.languages.join(", ") : null
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-ink-muted">
                Your specialist is assigned after booking, based on availability.
              </p>
            </div>
          ) : null}

          {related.length > 0 ? (
            <div className="rounded-2xl border border-surface-border bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-foreground">Related consultations</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`/${locale}/consultation/${r.slug}`}
                      className="flex items-center justify-between gap-2 text-sm text-ink-body hover:text-primary"
                    >
                      <span>{r.name}</span>
                      {r.price ? <span className="text-xs font-semibold text-gold">{formatConsultationPrice(r.price)}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`/${locale}/consultation`} className="mt-3 inline-block text-xs font-semibold text-primary hover:underline">
                View all consultations →
              </Link>
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
