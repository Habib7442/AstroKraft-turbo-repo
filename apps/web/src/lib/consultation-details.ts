import type { ConsultationGroupSlug } from "@astrokraft/db";
import type { FaqItem } from "@/lib/seo";

/**
 * Public detail-page copy for each consultation (/[locale]/consultation/[slug]).
 *
 * Price, name and image come from the `consultation_categories` row (merged
 * with consultation-catalog.ts) so they never drift from what checkout
 * charges. This file holds only the explanatory text. Keep it to what the
 * service genuinely includes: no durations, turnaround times or outcome
 * promises that the team hasn't confirmed.
 */
export interface ConsultationDetail {
  /** 2-3 sentence answer-first summary - the passage AI search is most likely to quote. */
  intro: string;
  /** What the consultation looks at. */
  covers: string[];
  /** Who it suits. */
  idealFor: string[];
  /** Consultation-specific questions; shared ones are added per group. */
  faqs: FaqItem[];
  /** Extra caution shown on the page, e.g. for health or money topics. */
  caution?: string;
}

const HEALTH_CAUTION =
  "Astrological guidance on health is traditional and spiritual in nature. It is not a medical diagnosis or treatment and is never a substitute for a qualified doctor. Please continue any medical care you are receiving.";

const MONEY_CAUTION =
  "Astrological guidance on money and business is traditional in nature and is not financial, investment, tax or legal advice. Please consult a qualified professional before making financial decisions.";

export const CONSULTATION_DETAILS: Record<string, ConsultationDetail> = {
  "general-astrology": {
    intro:
      "General Astrology is a one-to-one Vedic astrology consultation for the questions on your mind right now. Your astrologer reads your birth chart (Kundli) from your date, time and place of birth and gives guidance on the areas of life you want to discuss.",
    covers: [
      "A reading of your birth chart: ascendant (lagna), Moon sign and planetary placements",
      "Your current Mahadasha and Antardasha periods and what they traditionally indicate",
      "Guidance on your specific questions, whether about career, family, relationships or direction",
      "Traditional remedies where relevant, such as mantras, charity or gemstone suitability",
      "Time to ask follow-up questions during the session"
    ],
    idealFor: [
      "First-time consultations when you are not sure which area to focus on",
      "Several smaller questions across different parts of life",
      "Anyone who wants an overall reading of their chart"
    ],
    faqs: [
      {
        question: "What is the difference between General Astrology and Complete Life Analysis?",
        answer:
          "General Astrology focuses on the questions you bring to the session. Complete Life Analysis is a broader, detailed study of all major life areas and phases of your chart."
      },
      {
        question: "Will I be told which gemstone to wear?",
        answer:
          "If a gemstone is relevant to your question, the astrologer will check which planet's stone suits your chart. A gemstone is never recommended from your zodiac sign alone."
      }
    ]
  },

  "career-business": {
    intro:
      "The Career & Business consultation uses Vedic astrology to look at your work life: which direction suits your chart, how your current planetary periods may affect job or business decisions, and when the timing is traditionally considered favourable.",
    covers: [
      "The 10th house (career) and its ruling planet in your birth chart",
      "Indications for a job, a business or a mix of both",
      "Your current dasha period and its traditional effect on work and growth",
      "Timing questions such as job changes, promotions or starting a venture",
      "Traditional remedies for obstacles shown in the chart"
    ],
    idealFor: [
      "Professionals considering a job change or a new role",
      "People deciding between employment and starting a business",
      "Business owners looking for clarity on timing and direction"
    ],
    faqs: [
      {
        question: "Can astrology tell me which career is right for me?",
        answer:
          "Vedic astrology traditionally reads career tendencies from the 10th house, its lord and related planets. Your astrologer explains what your chart indicates so you can weigh it alongside your skills, interests and practical situation."
      },
      {
        question: "Is this the same as Business Mentorship?",
        answer:
          "No. Career & Business is an astrology consultation based on your birth chart. Business Mentorship sessions are practical strategy guidance for starting or growing a business."
      }
    ],
    caution: MONEY_CAUTION
  },

  "finance-wealth": {
    intro:
      "The Finance & Wealth consultation reads the wealth-related houses of your Vedic birth chart: the 2nd, 11th and 9th houses and their planets. It explains what your chart and current planetary periods traditionally indicate about income, savings and financial stability.",
    covers: [
      "The 2nd house (savings), 11th house (gains) and 9th house (fortune) in your chart",
      "The influence of Jupiter, Venus and the lords of the wealth houses",
      "Your current dasha period and its traditional effect on finances",
      "Periods traditionally considered favourable or challenging for financial decisions",
      "Traditional remedies such as mantras, charity or gemstone suitability"
    ],
    idealFor: [
      "People facing repeated financial ups and downs",
      "Anyone planning a major purchase or financial commitment",
      "Those who want to understand the wealth indications in their chart"
    ],
    faqs: [
      {
        question: "Will the astrologer give investment advice?",
        answer:
          "No. The consultation explains what your chart traditionally indicates. It is not financial or investment advice, so please speak to a qualified financial adviser before making investment decisions."
      }
    ],
    caution: MONEY_CAUTION
  },

  "health-well-being": {
    intro:
      "The Health & Well-Being consultation looks at what your Vedic birth chart traditionally indicates about vitality, stress and periods that may need extra care. It offers spiritual and lifestyle-oriented guidance and does not replace medical advice.",
    covers: [
      "The ascendant (lagna), 6th house and their planets, traditionally linked to health and vitality",
      "Planetary periods traditionally associated with stress or low energy",
      "Spiritual practices and traditional remedies such as mantras and charity",
      "Lifestyle and routine suggestions rooted in Vedic tradition"
    ],
    idealFor: [
      "People who want a spiritual perspective alongside their regular healthcare",
      "Those going through a stressful phase who want traditional guidance",
      "Anyone curious about the health indications in their chart"
    ],
    faqs: [
      {
        question: "Can astrology diagnose or treat a health condition?",
        answer:
          "No. Astrology does not diagnose or treat any medical condition. For any health concern, please see a qualified doctor. This consultation offers traditional, spiritual guidance only."
      }
    ],
    caution: HEALTH_CAUTION
  },

  "love-marriage": {
    intro:
      "The Love & Marriage consultation looks at relationships in your Vedic birth chart: the 7th house of partnership, Venus, and the planetary periods that traditionally influence love and married life. It suits singles, couples and anyone facing relationship questions.",
    covers: [
      "The 7th house, its lord and Venus in your birth chart",
      "Traditional indications about the timing of marriage",
      "Manglik (Mangal dosha) checks and what they mean in your chart",
      "Guidance on harmony and challenges in an existing relationship",
      "Traditional remedies where relevant"
    ],
    idealFor: [
      "Singles wondering about marriage timing",
      "Couples looking for guidance on harmony in their relationship",
      "Anyone concerned about Manglik dosha or delays in marriage"
    ],
    faqs: [
      {
        question: "Is Love & Marriage the same as Matchmaking?",
        answer:
          "No. Love & Marriage studies one person's chart for relationship questions. Matchmaking compares two birth charts (Kundli Milan) to assess compatibility for marriage."
      }
    ]
  },

  matchmaking: {
    intro:
      "Matchmaking (Kundli Milan) compares the birth charts of two people to assess their compatibility for marriage. Beyond the traditional Ashtakoot Guna Milan score, the astrologer looks at each chart as a whole, including Manglik dosha and the 7th house.",
    covers: [
      "Ashtakoot Guna Milan: the traditional 36-point compatibility score",
      "Manglik (Mangal dosha) assessment for both partners",
      "The 7th house and Venus in each chart",
      "How the two charts work together beyond the score",
      "Traditional remedies if doshas are found"
    ],
    idealFor: [
      "Families evaluating a marriage proposal",
      "Couples who want a detailed compatibility reading before marriage",
      "Anyone who has received a Guna Milan score and wants it explained"
    ],
    faqs: [
      {
        question: "What details do you need for matchmaking?",
        answer:
          "The date, time and place of birth of both people. The booking form collects the first person's details, and the astrologer will ask for the second person's when they contact you."
      },
      {
        question: "Is a high Guna Milan score enough?",
        answer:
          "Traditionally, no. The score is one part of matching. Astrologers also study doshas and the overall strength of both charts, which is why a full reading is recommended."
      }
    ]
  },

  "kundli-guidance": {
    intro:
      "Kundli Guidance is a consultation to read and explain your Vedic birth chart (Kundli) in depth, including your dasha periods. It helps you understand what your chart shows and how its planetary periods unfold over time.",
    covers: [
      "A walkthrough of your Kundli: houses, signs and planetary positions",
      "Your Vimshottari Mahadasha and Antardasha timeline",
      "The strengths and challenges traditionally indicated in your chart",
      "Explanations of yogas and doshas present in your chart",
      "Answers to your questions about your own Kundli"
    ],
    idealFor: [
      "People who have a Kundli but do not understand it",
      "Anyone who used the free Kundli tool and wants an expert reading",
      "Those who want to understand their dasha periods"
    ],
    faqs: [
      {
        question: "How is this different from the free Kundli tool?",
        answer:
          "The free Kundli tool generates your chart automatically. In Kundli Guidance, an astrologer reads and explains your chart personally and answers your questions."
      }
    ]
  },

  "education-studies": {
    intro:
      "The Education & Studies consultation uses Vedic astrology to look at learning, focus and academic direction. It reads the houses and planets traditionally linked to education, such as the 4th and 5th houses, Mercury and Jupiter, and is suitable for students and their parents.",
    covers: [
      "The 4th house (education) and 5th house (intellect) in the birth chart",
      "The influence of Mercury and Jupiter on learning",
      "Traditional indications about suitable fields of study",
      "Periods traditionally considered favourable for exams and admissions",
      "Simple traditional remedies for focus and concentration"
    ],
    idealFor: [
      "Students choosing a stream, course or field of study",
      "Parents looking for guidance on their child's education",
      "Students preparing for important exams"
    ],
    faqs: [
      {
        question: "Can parents book on behalf of a child?",
        answer:
          "Yes. Enter the child's date, time and place of birth in the booking form, and a parent can join the consultation."
      }
    ]
  },

  "complete-life-analysis": {
    intro:
      "Complete Life Analysis is the most detailed astrology consultation at AstroKraft. It covers career, wealth, relationships, health and the major phases of life in your Vedic birth chart, with a detailed report.",
    covers: [
      "A full study of all 12 houses of your birth chart",
      "Career, finances, relationships, family and health indications",
      "Your Mahadasha timeline and the major life phases ahead",
      "Important yogas and doshas in your chart",
      "Traditional remedies, including gemstone suitability where relevant",
      "A detailed written report"
    ],
    idealFor: [
      "Anyone who wants a complete reading rather than answers to one question",
      "People at a major turning point in life",
      "Those who want a detailed report to refer back to"
    ],
    faqs: [
      {
        question: "Does Complete Life Analysis include a report?",
        answer:
          "Yes. A detailed report is part of the Complete Life Analysis. Your astrologer will confirm the format when they schedule your session."
      }
    ],
    caution: HEALTH_CAUTION
  },

  "home-vastu-consultation": {
    intro:
      "Home Vastu Consultation is an online Vastu Shastra review of an existing house or flat. A Vastu specialist studies your home's layout and directions and suggests practical corrections, often without structural changes, to bring the space into better balance.",
    covers: [
      "Directional analysis of your home's layout",
      "Placement of the entrance, kitchen, bedrooms, toilets and puja room",
      "The Vastu zones (directions) and the elements traditionally linked to each",
      "Practical corrections and remedies, many without breaking walls",
      "Guidance on furniture placement and colours where relevant"
    ],
    idealFor: [
      "Families living in an existing house or flat",
      "Anyone who has recently moved into a new home",
      "People who want Vastu corrections without major renovation"
    ],
    faqs: [
      {
        question: "Do you visit the property?",
        answer:
          "This is an online consultation. The Vastu specialist will ask for your floor plan or layout details and photos when they contact you."
      },
      {
        question: "Will I have to break walls?",
        answer:
          "Not usually. Vastu specialists look for practical corrections first, such as placement changes and traditional remedies, before suggesting any structural change."
      }
    ]
  },

  "flat-vastu-analysis": {
    intro:
      "Flat Vastu Analysis is an online Vastu Shastra check of a floor plan or drawing before you buy a flat or start construction. It helps you spot Vastu issues while it is still easy to choose differently or change the plan.",
    covers: [
      "A directional review of the floor plan or architectural drawing",
      "Position of the main entrance, kitchen, bedrooms and toilets",
      "Vastu concerns in the plan and how serious they are traditionally considered",
      "Suggested changes to the plan or remedies for an existing layout"
    ],
    idealFor: [
      "Home buyers comparing flats before purchase",
      "Anyone about to start construction from a drawing",
      "Families who want a Vastu check before committing"
    ],
    faqs: [
      {
        question: "What do I need for a Flat Vastu Analysis?",
        answer:
          "The floor plan or drawing of the flat or building, with the north direction marked if possible. The specialist will tell you exactly what to send when they contact you."
      }
    ]
  },

  "business-essential-plan": {
    intro:
      "The Business Essential Plan combines Vastu guidance with business strategy for small businesses, shops and new entrepreneurs. It helps you set up your workspace in line with Vastu principles and gives practical direction for the early stage of your business.",
    covers: [
      "Vastu review of your shop, office or workspace",
      "Placement of the entrance, cash counter, seating and storage",
      "Practical business guidance for small and new businesses",
      "Remedies and corrections suited to a working space"
    ],
    idealFor: ["Shop owners and small businesses", "New entrepreneurs setting up their first space", "Home-based businesses"],
    faqs: [
      {
        question: "Which Business plan should I choose?",
        answer:
          "Essential suits small businesses and new entrepreneurs, Growth suits established businesses planning expansion, and Elite suits business leaders and larger enterprises. If you are unsure, contact us on WhatsApp before booking."
      }
    ],
    caution: MONEY_CAUTION
  },

  "business-growth-plan": {
    intro:
      "The Business Growth Plan is for established businesses that want to expand. It combines a Vastu review of your business premises with strategic guidance on growth, positioning and decision-making.",
    covers: [
      "Vastu review of your business premises",
      "Guidance on layout for teams, sales areas and storage",
      "Strategic guidance on expansion and growth decisions",
      "Remedies and corrections suited to a growing business"
    ],
    idealFor: [
      "Established businesses planning expansion",
      "Owners opening a new branch or larger premises",
      "Businesses facing stagnation that want a fresh perspective"
    ],
    faqs: [
      {
        question: "Which Business plan should I choose?",
        answer:
          "Essential suits small businesses and new entrepreneurs, Growth suits established businesses planning expansion, and Elite suits business leaders and larger enterprises. If you are unsure, contact us on WhatsApp before booking."
      }
    ],
    caution: MONEY_CAUTION
  },

  "business-elite-plan": {
    intro:
      "The Business Elite Plan is AstroKraft's most comprehensive business programme, for business leaders and ambitious enterprises. It brings together Vastu, strategy and business guidance in one engagement.",
    covers: [
      "In-depth Vastu review of business premises",
      "Strategic guidance on positioning, scaling and leadership decisions",
      "Business guidance tailored to larger enterprises",
      "Remedies and corrections across your business spaces"
    ],
    idealFor: [
      "Business leaders and founders of larger enterprises",
      "Companies planning major expansion or new premises",
      "Owners who want a comprehensive Vastu and strategy engagement"
    ],
    faqs: [
      {
        question: "Do you handle factories, hotels and large projects?",
        answer:
          "Yes. For factories, hotels, commercial complexes, large showrooms and corporate projects, we offer Corporate & Signature Advisory with custom pricing. Enquire on WhatsApp."
      }
    ],
    caution: MONEY_CAUTION
  },

  "job-to-business-transition": {
    intro:
      "Job to Business Transition is a mentorship session for working professionals who want to start their own business. It gives you a structured roadmap for moving from employment to running your own venture.",
    covers: [
      "Assessing your readiness to leave a job",
      "A structured roadmap for the transition",
      "Choosing a business direction that fits your skills",
      "Planning the first steps and avoiding common mistakes"
    ],
    idealFor: [
      "Salaried professionals planning to start a business",
      "People running a side business they want to make full-time",
      "Anyone unsure how to begin the move from job to business"
    ],
    faqs: [
      {
        question: "Is this an astrology consultation?",
        answer:
          "No. Business Mentorship sessions are practical business guidance. For an astrology view of your career, book the Career & Business consultation."
      }
    ],
    caution: MONEY_CAUTION
  },

  "business-idea-startup-guidance": {
    intro:
      "Business Idea & Startup Guidance is a mentorship session to bring clarity to a new business idea. It covers business model validation, niche selection and early execution so you can start with a clear plan.",
    covers: [
      "Validating your business idea and model",
      "Choosing and narrowing your niche",
      "Early execution: first customers, offer and priorities",
      "Common pitfalls for early-stage startups"
    ],
    idealFor: [
      "First-time founders with an idea",
      "People choosing between several business ideas",
      "Early-stage startups looking for direction"
    ],
    faqs: [
      {
        question: "Is this an astrology consultation?",
        answer:
          "No. Business Mentorship sessions are practical business guidance. For an astrology view of your career, book the Career & Business consultation."
      }
    ],
    caution: MONEY_CAUTION
  },

  "one-to-one-business-strategy": {
    intro:
      "One-to-One Business Strategy is a deep-dive personal strategy session for business owners. It focuses on scaling, positioning and the key decisions in front of your business.",
    covers: [
      "A review of your current business situation",
      "Strategy for scaling and growth",
      "Positioning against competitors",
      "Guidance on the specific decisions you bring to the session"
    ],
    idealFor: [
      "Business owners at a decision point",
      "Founders planning to scale",
      "Owners who want a focused strategy session"
    ],
    faqs: [
      {
        question: "Is this an astrology consultation?",
        answer:
          "No. Business Mentorship sessions are practical business guidance. For an astrology view of your career, book the Career & Business consultation."
      }
    ],
    caution: MONEY_CAUTION
  }
};

/** What to have ready, by group. */
export const WHAT_YOU_NEED: Record<ConsultationGroupSlug, string> = {
  astrology:
    "Your date of birth, exact time of birth and place of birth. These are needed to cast your Vedic birth chart accurately, and the booking form asks for them.",
  vastu:
    "Your floor plan or layout, with the north direction marked if possible, plus a few photos. The specialist will tell you exactly what to share when they contact you.",
  business_vastu:
    "Details of your business and your premises' layout or floor plan. The specialist will tell you exactly what to share when they contact you.",
  business_mentorship:
    "A short description of your current situation and the questions or decisions you want to work on."
};

/** The real booking flow - keep in step with components/consultation-booking-flow.tsx. */
export function howItWorks(group: ConsultationGroupSlug) {
  return [
  {
    title: "Book and pay securely",
    text: "Tap Book Now, sign in, fill in your name, phone number and birth details, and pay online through Razorpay (UPI, cards or net banking)."
  },
  {
    title: "We match your specialist",
    text: "AstroKraft assigns the verified astrologer or Vastu specialist best suited to your consultation, based on availability."
  },
  {
    title: "We call to schedule",
    text: "Our team contacts you on your phone number to fix a session time that suits you."
  },
  {
    title: "Your consultation",
    text:
      group === "business_vastu"
        ? "Your sessions take place online by video call; the exact format for your business is confirmed when we schedule."
        : "Your session takes place online by video call, with time for your questions."
  }
  ];
}

/** Questions shared by every consultation; `name` is the display title, e.g. "Career & Business Consultation". */
export function sharedConsultationFaqs(name: string, priceLabel: string | null, group: ConsultationGroupSlug): FaqItem[] {
  return [
    ...(priceLabel
      ? [
          {
            question: `How much does the ${name} cost?`,
            answer: `The ${name} costs ${priceLabel}, paid securely online when you book.`
          }
        ]
      : []),
    {
      question: "Can I choose my astrologer?",
      answer:
        "AstroKraft matches each booking with the verified specialist best suited to it, based on the consultation and availability. You can share any preference when our team calls to schedule."
    },
    {
      question: "Is the consultation online?",
      answer:
        group === "business_vastu"
          ? "Yes, sessions take place online by video call, so you can book from anywhere in India. The exact format for your business is confirmed when we schedule."
          : "Yes. Consultations take place online by video call, so you can book from anywhere in India."
    }
  ];
}
