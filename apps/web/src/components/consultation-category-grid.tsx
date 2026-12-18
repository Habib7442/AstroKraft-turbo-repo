import Image from "next/image";
import Link from "next/link";
import type { ConsultationCategory } from "@astrokraft/db";
import {
  CONSULTATION_GROUPS,
  CORPORATE_ADVISORY,
  WHY_CHOOSE_ASTROWORLD_ITEMS,
  formatConsultationPrice,
  mergeConsultationCategories,
  type EnrichedConsultationCategory
} from "@/lib/consultation-catalog";

interface ConsultationCategoryGridProps {
  categories: ConsultationCategory[];
  locale: string;
  onSelectCategory?: (categoryId: string) => void;
  showTrustStrip?: boolean;
}

function ConsultationCardBody({ item }: { item: EnrichedConsultationCategory }) {
  return (
    <>
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1D1238]">
        {item.resolvedImageUrl ? (
          <Image
            src={item.resolvedImageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl">{item.icon || "✨"}</div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#221A3D] via-[#221A3D]/20 to-transparent" />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <h3 className="font-serif text-sm font-bold leading-snug text-white sm:text-base">{item.name}</h3>
          {item.resolvedDescription ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#D8D1EC]">{item.resolvedDescription}</p>
          ) : null}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E8973A] to-[#C9A24B] px-3.5 py-1 text-xs font-extrabold text-[#1C1233] shadow-sm transition-transform group-hover:scale-[1.03]">
            {item.price ? formatConsultationPrice(item.price) : "Book"}
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </>
  );
}

export function ConsultationCategoryGrid({
  categories,
  locale,
  onSelectCategory,
  showTrustStrip = true
}: ConsultationCategoryGridProps) {
  const enriched = mergeConsultationCategories(categories);

  const cardClassName =
    "group flex h-full flex-col overflow-hidden rounded-2xl border border-[#C9A24B]/35 bg-gradient-to-b from-[#2E165D] via-[#221A3D] to-[#1A1230] text-left shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-[#E8973A] hover:shadow-xl hover:shadow-primary/20";

  return (
    <div className="flex flex-col gap-10">
      {CONSULTATION_GROUPS.map((group) => {
        const groupItems = enriched.filter((item) => item.resolvedGroup === group.slug);
        if (groupItems.length === 0) return null;

        const gridCols =
          group.slug === "vastu"
            ? "grid-cols-1 sm:grid-cols-2"
            : group.slug === "business_vastu" || group.slug === "business_mentorship"
              ? "grid-cols-1 sm:grid-cols-3"
              : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

        return (
          <div key={group.slug} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A24B]/40 bg-[#221A3D] text-sm shadow-sm">
                  {group.badge}
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground sm:text-xl">{group.title}</h3>
                  <p className="text-xs text-ink-body sm:text-sm">{group.subtitle}</p>
                </div>
              </div>
            </div>

            <div className={`grid gap-4 ${gridCols}`}>
              {groupItems.map((item) =>
                onSelectCategory ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectCategory(item.id)}
                    className={cardClassName}
                  >
                    <ConsultationCardBody item={item} />
                  </button>
                ) : (
                  <Link
                    key={item.id}
                    href={`/${locale}/consultation?category=${item.id}`}
                    className={cardClassName}
                  >
                    <ConsultationCardBody item={item} />
                  </Link>
                )
              )}
            </div>
          </div>
        );
      })}

      {/* Corporate & Signature Advisory (Custom Pricing via WhatsApp) */}
      <div className="overflow-hidden rounded-2xl border border-[#C9A24B]/45 bg-gradient-to-r from-[#2E165D] via-[#221A3D] to-[#1A1230] shadow-lg">
        <div className="grid grid-cols-1 items-center md:grid-cols-[240px_1fr]">
          <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:h-full">
            <Image
              src={CORPORATE_ADVISORY.imageUrl}
              alt={CORPORATE_ADVISORY.title}
              fill
              sizes="(max-width: 768px) 100vw, 240px"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#221A3D]/60" />
          </div>

          <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-block rounded-full border border-[#C9A24B]/40 bg-[#C9A24B]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#F4D078]">
                Custom Pricing
              </span>
              <h3 className="mt-2 font-serif text-xl font-bold text-white">{CORPORATE_ADVISORY.title}</h3>
              <p className="mt-1 max-w-xl text-sm text-[#D8D1EC]">{CORPORATE_ADVISORY.description}</p>
            </div>

            <a
              href={CORPORATE_ADVISORY.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E8973A] to-[#C9A24B] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wide text-[#1C1233] shadow-md transition-transform hover:scale-[1.02]"
            >
              Enquire on WhatsApp →
            </a>
          </div>
        </div>
      </div>

      {/* Why Choose AstroKraft™ Trust Strip */}
      {showTrustStrip ? (
        <div className="rounded-2xl border border-[#C9A24B]/30 bg-gradient-to-r from-[#221A3D] via-[#2B1B52] to-[#221A3D] p-5 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-serif text-sm font-bold text-[#F4D078] sm:text-base">Why Choose AstroKraft™</span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {WHY_CHOOSE_ASTROWORLD_ITEMS.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs text-[#E8E2F8]">
                  <span aria-hidden="true">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-[#B9B0D6]">
            *Scope, duration and report details may vary as per the chosen plan. Consultations provide guidance and
            strategic insights; results may vary from person to person.
          </p>
        </div>
      ) : null}
    </div>
  );
}
