import type { ConsultationCategory } from "@astrokraft/db";
import { ConsultationCategoryGrid } from "@/components/consultation-category-grid";

interface ConsultationCategoryShowcaseProps {
  categories: ConsultationCategory[];
  locale: string;
}

export function ConsultationCategoryShowcase({ categories, locale }: ConsultationCategoryShowcaseProps) {
  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-10 sm:py-14">
      <div className="mb-8 text-left">
        <h2 className="font-serif italic text-2xl sm:text-3xl font-bold text-foreground underline decoration-gold decoration-2 underline-offset-4">
          Choose Your Consultation
        </h2>
        <p className="mt-2 text-sm text-ink-body sm:text-base">
          Personalised guidance for your Life, Space &amp; Business Growth.
        </p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-gold">
          Matched with a verified Vedic astrologer or Vastu specialist for your question
        </p>
      </div>

      <ConsultationCategoryGrid categories={categories} locale={locale} />
    </section>
  );
}
