import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ConsultationCategory } from "@astrokraft/db";
import { getSupabaseClient } from "@/lib/supabase";
import { isValidLocale } from "@/lib/locales";
import { enrichConsultationCategory, formatConsultationPrice } from "@/lib/consultation-catalog";
import {
  SITE,
  breadcrumbSchema,
  constructMetadata,
  faqSchema,
  toJsonLdString,
  type FaqItem
} from "@/lib/seo";

// Local landing page for "astrologer in Silchar" searches. Search Console
// showed ~146 impressions a quarter for these queries with zero clicks,
// because no page was built for that intent. Static route, so it wins over
// the [category] catch-all.
export const revalidate = 300;

const PATH = "/astrologer-in-silchar";

interface AstrologerRow {
  id: string;
  name: string;
  photo_url: string | null;
  experience_years: number | null;
  languages: string[] | null;
}

async function getData() {
  const supabase = getSupabaseClient();
  const [{ data: astrologers }, { data: categories }] = await Promise.all([
    supabase
      .from("astrologers")
      .select("id, name, photo_url, experience_years, languages")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    // Same rule as /consultation: only priced (bookable) categories.
    supabase
      .from("consultation_categories")
      .select("*")
      .eq("is_active", true)
      .gt("price", 0)
      .order("sort_order", { ascending: true })
  ]);
  const consultations = (categories ?? []).map((c) => enrichConsultationCategory(c as ConsultationCategory));
  return { astrologers: (astrologers ?? []) as AstrologerRow[], consultations };
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return constructMetadata({
    title: "Astrologer in Silchar: Vedic Consultation",
    description: `Vedic astrologers and Vastu specialists in Rangirkhari, Silchar (Assam ${SITE.contact.address.postalCode}). Visit Monday to Saturday, 10 AM to 8 PM, or consult online by video call.`,
    path: PATH,
    locale: isValidLocale(locale) ? locale : "en"
  });
}

export default async function AstrologerInSilcharPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const { astrologers, consultations } = await getData();
  const astrology = consultations.filter((c) => c.resolvedGroup === "astrology");
  const vastu = consultations.filter((c) => c.resolvedGroup === "vastu");
  const astrologyPrices = astrology.map((c) => Number(c.price)).filter((p) => p > 0);
  const minPrice = astrologyPrices.length ? Math.min(...astrologyPrices) : null;
  const maxPrice = astrologyPrices.length ? Math.max(...astrologyPrices) : null;
  const languages = Array.from(new Set(astrologers.flatMap((a) => a.languages ?? [])));
  const speaksBengali = languages.some((l) => l.toLowerCase() === "bengali");
  const address = SITE.contact.address.short;

  const faqs: FaqItem[] = [
    ...(minPrice !== null && maxPrice !== null
      ? [
          {
            question: "How much does an astrology consultation cost at AstroKraft in Silchar?",
            answer: `Astrology consultations at AstroKraft cost ${formatConsultationPrice(minPrice)} to ${formatConsultationPrice(maxPrice)}, depending on the topic. Each consultation's fee is listed on its page and paid securely online when you book.`
          }
        ]
      : []),
    {
      question: "Can I visit AstroKraft in person in Silchar?",
      answer: `Yes. AstroKraft is at ${address}, open ${SITE.hours.display}. Call or WhatsApp ${SITE.contact.phoneDisplay} before visiting if you want to make sure a specialist is available.`
    },
    {
      question: "Can I consult online if I live outside Silchar?",
      answer:
        "Yes. Every consultation can be booked online and takes place by video call, so you can consult from Karimganj, Hailakandi, anywhere in the Barak Valley or anywhere in India."
    },
    ...(speaksBengali
      ? [
          {
            question: "Can I consult in Bengali?",
            answer: `Yes. Consultations are available in ${languages.join(", ")}. Mention your preferred language when our team calls to schedule your session.`
          }
        ]
      : []),
    {
      question: "Can I buy certified gemstones and Rudraksha in Silchar?",
      answer:
        "Yes. AstroKraft sells lab-certified Vedic gemstones, Rudraksha and Vastu products. You can see them at the Rangirkhari store or order online with delivery across India."
    },
    {
      question: "Do you offer Vastu consultations for homes in Silchar?",
      answer:
        "Yes. AstroKraft's Vastu specialists review existing homes and flats, and check floor plans before you buy or build. Consultations are online, so the specialist will ask for your floor plan and photos."
    }
  ];

  // LocalBusiness is already rendered site-wide by the root layout.
  const jsonLd = [
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Astrologer in Silchar", path: PATH }
    ]),
    faqSchema(faqs)
  ];

  const consultationList = (items: typeof consultations) => (
    <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((c) => (
        <li key={c.id}>
          <Link
            href={`/${locale}/consultation/${c.slug}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-surface-border bg-white px-4 py-3 text-sm transition-colors hover:border-primary/40"
          >
            <span className="font-semibold text-foreground">{c.name}</span>
            {c.price ? <span className="shrink-0 text-xs font-bold text-gold">{formatConsultationPrice(Number(c.price))}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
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
          <span className="text-ink-body">Astrologer in Silchar</span>
        </nav>
      </div>

      <section className="mx-auto w-full max-w-6xl px-6 py-6">
        <div className="rounded-2xl border border-[#C9A24B]/35 bg-gradient-to-b from-[#2E165D] via-[#221A3D] to-[#1A1230] p-6 shadow-lg sm:p-10">
          <span className="inline-block rounded-full border border-[#C9A24B]/40 bg-[#C9A24B]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#F4D078]">
            Rangirkhari, Silchar · Barak Valley
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">Astrologer in Silchar</h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#D8D1EC]">
            AstroKraft is a Vedic astrology and certified gemstone store at {address}. You can visit us{" "}
            {SITE.hours.display.replace(" IST", "")}, or book a consultation online by video call from anywhere in
            India.{minPrice !== null ? ` Astrology consultations start at ${formatConsultationPrice(minPrice)}.` : ""}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/consultation`}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E8973A] to-[#C9A24B] px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-[#1C1233] shadow-md transition-transform hover:scale-[1.02]"
            >
              Book a consultation <span aria-hidden="true">→</span>
            </Link>
            <a
              href={`tel:${SITE.contact.phone}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              Call {SITE.contact.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-6 pb-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-10">
          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground">Vedic astrology consultations</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-body sm:text-base">
              Choose the area of life you want guidance on. Your astrologer reads your birth chart (Kundli) from your
              date, time and place of birth. Each consultation has its own page with what it covers and its fee.
            </p>
            {consultationList(astrology)}
          </section>

          {vastu.length > 0 ? (
            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground">Vastu consultation for Silchar homes</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-body sm:text-base">
                For an existing house or flat, or a floor plan before you buy or build. Vastu consultations are online:
                the specialist reviews your floor plan and photos.
              </p>
              {consultationList(vastu)}
            </section>
          ) : null}

          {astrologers.length > 0 ? (
            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground">Our astrologers</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-body sm:text-base">
                After you book, AstroKraft matches you with the specialist best suited to your question, based on
                availability.
              </p>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {astrologers.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 rounded-xl border border-surface-border bg-white p-4">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-surface-tint">
                      {a.photo_url ? (
                        <Image src={a.photo_url} alt={a.name} fill sizes="48px" className="object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-lg">🙏</span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{a.name}</p>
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
            </section>
          ) : null}

          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground">Gemstones, Rudraksha and puja services</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-ink-body sm:text-base">
              <li>
                <Link href={`/${locale}/vedic-gemstones`} className="font-semibold text-primary hover:underline">
                  Lab-certified Vedic gemstones
                </Link>{" "}
                such as Yellow Sapphire, Blue Sapphire, Emerald, Ruby and Pearl.
              </li>
              <li>
                <Link href={`/${locale}/rudraksha`} className="font-semibold text-primary hover:underline">
                  Rudraksha beads and malas
                </Link>
                , from 3 Mukhi to Gauri Shankar.
              </li>
              <li>
                <Link href={`/${locale}/purohit-booking`} className="font-semibold text-primary hover:underline">
                  Book a purohit
                </Link>{" "}
                for pujas and rituals.
              </li>
              <li>
                Not sure which stone suits you? Try the free{" "}
                <Link href={`/${locale}/gemstone-recommendation`} className="font-semibold text-primary hover:underline">
                  gemstone finder
                </Link>{" "}
                or{" "}
                <Link href={`/${locale}/free-kundli`} className="font-semibold text-primary hover:underline">
                  free Kundli
                </Link>
                .
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground">Frequently asked questions</h2>
            <div className="mt-3 flex flex-col gap-3">
              {faqs.map((faq) => (
                <div key={faq.question} className="rounded-xl border border-surface-border bg-white p-4">
                  <h3 className="text-sm font-bold text-foreground">{faq.question}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-body">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <p className="text-[11px] leading-relaxed text-ink-muted">
            Consultations provide guidance based on traditional Vedic practice; results vary from person to person.
            Astrology is not a substitute for medical, legal or financial advice.
          </p>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-surface-border bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-foreground">Visit AstroKraft</h2>
            <address className="mt-3 flex flex-col gap-3 text-sm not-italic text-ink-body">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Address</p>
                <p className="mt-0.5 text-foreground">{address}, India</p>
                <a
                  href={SITE.contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Get directions →
                </a>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Opening hours</p>
                <p className="mt-0.5 text-foreground">{SITE.hours.display}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Phone / WhatsApp</p>
                <a href={`tel:${SITE.contact.phone}`} className="mt-0.5 block font-semibold text-primary hover:underline">
                  {SITE.contact.phoneDisplay}
                </a>
                <a
                  href={SITE.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Message on WhatsApp →
                </a>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Areas served</p>
                <p className="mt-0.5">Silchar, Cachar, Karimganj, Hailakandi and online across India</p>
              </div>
            </address>
          </div>
        </aside>
      </div>
    </main>
  );
}
