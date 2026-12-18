-- ========================================================
-- Migration: Expand Consultation Categories (Astrology, Vastu, Business & Mentorship)
-- ========================================================

ALTER TABLE public.consultation_categories
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS group_slug TEXT NOT NULL DEFAULT 'astrology',
  ADD COLUMN IF NOT EXISTS image_url TEXT;

CREATE INDEX IF NOT EXISTS idx_consultation_categories_group_slug
  ON public.consultation_categories(group_slug, sort_order);

-- Upsert all 15 consultation offerings from the AstroKraft Consultation Menu:
-- 1. Astrology Consultations (7)
-- 2. Vastu Consultations (Online) (2)
-- 3. Business Vastu & Mentorship (3)
-- 4. Business Mentorship (Job to Business) (3)

INSERT INTO public.consultation_categories (
  name, slug, icon, color, description, group_slug, image_url, price, sort_order, is_active
) VALUES
  -- Astrology Consultations
  (
    'General Astrology',
    'general-astrology',
    '☸️',
    '#2E185E',
    'Overall guidance for your key questions',
    'astrology',
    '/images/consultations/general-astrology.jpg',
    1000,
    0,
    true
  ),
  (
    'Career & Business',
    'career-business',
    '💼',
    '#FCE7B0',
    'Growth, stability & the right direction',
    'astrology',
    '/images/consultations/career-business.jpg',
    1900,
    1,
    true
  ),
  (
    'Finance & Wealth',
    'finance-wealth',
    '🪙',
    '#FBD5CC',
    'Wealth creation & financial prosperity',
    'astrology',
    '/images/consultations/finance-wealth.jpg',
    3700,
    2,
    true
  ),
  (
    'Love & Marriage',
    'love-marriage',
    '💗',
    '#E4DBFA',
    'Relationship harmony & marital life guidance',
    'astrology',
    '/images/consultations/love-marriage.jpg',
    901,
    3,
    true
  ),
  (
    'Matchmaking',
    'matchmaking',
    '💍',
    '#F5D0FE',
    'Birth chart matching for a compatible & harmonious alliance',
    'astrology',
    '/images/consultations/matchmaking.jpg',
    1500,
    4,
    true
  ),
  (
    'Education & Studies',
    'education-studies',
    '🎓',
    '#D6ECFB',
    'Focus, direction & success in education',
    'astrology',
    '/images/consultations/education-studies.jpg',
    640,
    5,
    true
  ),
  (
    'Complete Life Analysis',
    'complete-life-analysis',
    '🪷',
    '#FDE68A',
    'Career, wealth, relationships, health & major life phases (detailed report)',
    'astrology',
    '/images/consultations/complete-life-analysis.jpg',
    4900,
    6,
    true
  ),

  -- Vastu Consultations (Online)
  (
    'Home Vastu Consultation',
    'home-vastu-consultation',
    '🏡',
    '#FEF3C7',
    'For house, flat & residential spaces (existing property)',
    'vastu',
    '/images/consultations/home-vastu.jpg',
    3000,
    10,
    true
  ),
  (
    'Flat Vastu Analysis',
    'flat-vastu-analysis',
    '📐',
    '#DBEAFE',
    'Online floor plan & drawing check for new purchase or construction',
    'vastu',
    '/images/consultations/flat-vastu.jpg',
    3000,
    11,
    true
  ),

  -- Business Vastu & Mentorship
  (
    'Business Essential Plan',
    'business-essential-plan',
    '🏪',
    '#EDE9FE',
    'For small businesses, shops & new entrepreneurs',
    'business_vastu',
    '/images/consultations/business-essential.jpg',
    25000,
    20,
    true
  ),
  (
    'Business Growth Plan',
    'business-growth-plan',
    '📈',
    '#EDE9FE',
    'For established businesses seeking expansion',
    'business_vastu',
    '/images/consultations/business-growth.jpg',
    50000,
    21,
    true
  ),
  (
    'Business Elite Plan',
    'business-elite-plan',
    '💎',
    '#FEF3C7',
    'For business leaders & ambitious enterprises',
    'business_vastu',
    '/images/consultations/business-elite.jpg',
    100000,
    22,
    true
  ),

  -- Business Mentorship (Job to Business)
  (
    'Job to Business Transition',
    'job-to-business-transition',
    '🚀',
    '#F3E8FF',
    'Structured roadmap for working professionals transitioning into their own business',
    'business_mentorship',
    '/images/consultations/career-business.jpg',
    2999,
    30,
    true
  ),
  (
    'Business Idea & Startup Guidance',
    'business-idea-startup-guidance',
    '💡',
    '#F3E8FF',
    'Clarity on business model validation, niche selection & early startup execution',
    'business_mentorship',
    '/images/consultations/business-essential.jpg',
    4999,
    31,
    true
  ),
  (
    'One-to-One Business Strategy',
    'one-to-one-business-strategy',
    '🧭',
    '#F3E8FF',
    'Deep-dive personal strategy session for scaling, positioning & decision-making',
    'business_mentorship',
    '/images/consultations/business-growth.jpg',
    9999,
    32,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  icon = EXCLUDED.icon,
  color = EXCLUDED.color,
  description = EXCLUDED.description,
  group_slug = EXCLUDED.group_slug,
  image_url = EXCLUDED.image_url,
  price = EXCLUDED.price,
  sort_order = EXCLUDED.sort_order,
  is_active = true;
