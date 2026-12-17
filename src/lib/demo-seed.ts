import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { IdeaAssumptions, MarketReport } from "@/types/vyvsay";

const DEMO_EMAIL = "demo@vyvsay.ai";

const DEMO_IDEAS: Array<{
  title: string;
  description: string;
  targetLocation: string;
  targetSegment: string;
  pricePoint: number;
  incomeTier: "budget" | "middle" | "affluent";
  capitalRequired: string;
  report: MarketReport;
}> = [
  {
    title: "Macro-Tracked Home Tiffin Subscription",
    description:
      "Fresh, protein-rich home-style daily meals with exact calorie & macro labels delivered to tech professionals and students.",
    targetLocation: "Bengaluru (HSR & Koramangala)",
    targetSegment: "Working tech professionals & fitness-conscious renters",
    pricePoint: 249,
    incomeTier: "middle",
    capitalRequired: "Low-Medium",
    report: {
      summary:
        "Strong urban demand (81/100) in HSR & Koramangala driven by 24–34 yr solo renters tired of oily restaurant food and pricey salad bowls. Existing tiffin services lack macro transparency and consistent delivery.",
      viabilityScore: 81,
      scores: {
        demand: 86,
        competitionGap: 76,
        purchasingPower: 82,
        executionRisk: 78,
      },
      capitalRequired: "Low-Medium",
      demographics: {
        overview:
          "High density of single working professionals and PG/co-living residents ordering 10+ meals/week.",
        ageGroup: "22–34 years",
        incomeProfile: "Middle to upper-middle urban earners (₹8L–₹22L/yr)",
        geoDemand:
          "Peak concentration in Bengaluru HSR Layout, Koramangala, and Indiranagar tech corridors.",
        purchasingPowerNote:
          "₹249/meal sits comfortably between local ₹120 tiffins and ₹380+ cloud-kitchen fitness bowls.",
        interests: [
          "High-protein home food",
          "Gym & fitness tracking",
          "Predictable monthly meal plans",
          "Zero delivery surge fees",
        ],
      },
      competitors: [
        {
          id: "comp-tiffin-1",
          name: "EatFit / Curefoods",
          type: "Direct",
          pricing: "₹280 – ₹420 / meal",
          strengths: "Strong app UX, wide menu, brand trust",
          reviewPainPoints:
            "3.5★ reviews cite repetitive taste, small portions, and fluctuating delivery fees.",
          rating: "3.5 / 5",
        },
        {
          id: "comp-tiffin-2",
          name: "Local Auntie Tiffin Networks",
          type: "Indirect",
          pricing: "₹110 – ₹150 / meal",
          strengths: "Authentic home taste and very low price",
          reviewPainPoints:
            "No calorie/macro info, rigid menu, and unreliable WhatsApp-only coordination.",
          rating: "3.8 / 5",
        },
        {
          id: "comp-tiffin-3",
          name: "Swiggy / Zomato Daily Bowls",
          type: "Indirect",
          pricing: "₹320 – ₹490 / meal",
          strengths: "Instant on-demand ordering",
          reviewPainPoints:
            "High platform markups, packaging waste, and oil-heavy restaurant prep.",
          rating: "3.9 / 5",
        },
      ],
      underservedOpportunities: [
        "Verified macro & protein breakdown on affordable sub-₹250 home-style meals.",
        "Flexible pause/swap subscription via WhatsApp without app bloat.",
        "Co-living & gym-partner batch drop-offs to cut last-mile delivery cost by 40%.",
      ],
      risksAndStrategies: [
        {
          id: "risk-tiffin-1",
          title: "Kitchen Hygiene & Consistency Drift",
          severity: "High",
          risk: "One bad batch or late lunch breaks subscription trust immediately.",
          mitigation:
            "Start with a 30-subscriber cap from one FSSAI-certified cloud kitchen and batch-deliver by 12:30 PM.",
          confidence: "High",
        },
        {
          id: "risk-tiffin-2",
          title: "Last-Mile Delivery Margin Squeeze",
          severity: "Medium",
          risk: "Individual rider payouts eat into ₹249 meal margins.",
          mitigation:
            "Cluster deliveries to tech parks and co-living lobbies with fixed 12:15 PM & 7:45 PM slots.",
          confidence: "High",
        },
      ],
      evidence: [
        {
          id: "ev-tiffin-1",
          section: "competitors",
          claim: "Fitness meal apps average 3.5★ due to small portions & high fees",
          sourceTitle: "Play Store & Zomato Review Audit",
          sourceUrl: "https://www.zomato.com",
          snippet:
            "Users frequently complain about ₹90+ extra platform/packaging charges on ₹280 bowls.",
          confidence: "High",
        },
        {
          id: "ev-tiffin-2",
          section: "demographics",
          claim: "HSR & Koramangala have 180k+ solo tech renters",
          sourceTitle: "Urban Co-Living Demand Report",
          sourceUrl: "https://www.ibef.org",
          snippet:
            "Co-living occupancy exceeds 88% in Bengaluru tech corridors with high recurring food spend.",
          confidence: "Medium",
        },
      ],
      validationPlaybook: {
        interviewScript: [
          "How did you handle lunch & dinner on weekdays last week?",
          "What do you dislike most about your current tiffin or food-delivery routine?",
          "Have you ever tried tracking protein/calories? What made you quit or stick with it?",
          "If a fresh home-style meal with 35g protein was delivered to your lobby at ₹249, what would stop you from trying a 5-day pass?",
          "Would you prefer ordering via a 1-tap WhatsApp bot or a dedicated app?",
        ],
        landingPageTest: {
          headline: "35g Protein Home-Style Meals at ₹249 — Delivered to Your Lobby",
          subheadline:
            "No restaurant oil. No surge fees. Macro-verified daily tiffins for HSR & Koramangala.",
          cta: "Book 5-Day Trial (₹999)",
          targetMetric: "≥15% trial-click rate from 200 gym/co-living flyers & WhatsApp shares",
        },
        checklist: [
          {
            id: "chk-t-1",
            task: "Interview 10 gym-goers at Cult.fit / local gyms in HSR Layout",
            channel: "In-person outside gym",
            done: true,
          },
          {
            id: "chk-t-2",
            task: "Sell 15 paid 5-day trial passes via Google Form + UPI",
            channel: "Co-living WhatsApp Groups",
            done: false,
          },
          {
            id: "chk-t-3",
            task: "Track 5-day retention & feedback score (target ≥4.5/5)",
            channel: "WhatsApp Feedback",
            done: false,
          },
        ],
      },
      aiModelUsed: "Qwen/Qwen2.5-72B-Instruct",
      dataMode: "live-hf",
    },
  },
  {
    title: "Voice-First WhatsApp Billing for Kirana Stores",
    description:
      "Simple Hindi/regional voice-note to GST bill & udhaar ledger assistant inside WhatsApp for neighborhood grocery owners.",
    targetLocation: "Jaipur & Tier-2 Rajasthan",
    targetSegment: "Independent Kirana & hardware store owners",
    pricePoint: 399,
    incomeTier: "budget",
    capitalRequired: "Low",
    report: {
      summary:
        "Moderate-high viability (73/100). Kirana owners strongly resist complex POS apps, but 90%+ use WhatsApp daily. Monetizing at ₹399/month requires hands-on onboarding or distributor partnerships.",
      viabilityScore: 73,
      scores: {
        demand: 79,
        competitionGap: 72,
        purchasingPower: 64,
        executionRisk: 75,
      },
      capitalRequired: "Low",
      demographics: {
        overview:
          "Family-run retail shops doing ₹15k–₹60k daily turnover with 1–3 staff members.",
        ageGroup: "28–52 years",
        incomeProfile: "Small merchant / budget SaaS tier (price-sensitive)",
        geoDemand:
          "High volume of unorganized kirana clusters in Jaipur, Kota, and Udaipur.",
        purchasingPowerNote:
          "Merchants hesitate at ₹399/mo upfront; freemium or ₹99 starter tier converts 3x faster.",
        interests: [
          "Fast udhaar (credit) reminders",
          "Hindi voice-to-bill",
          "Zero new app learning",
          "Daily profit summary",
        ],
      },
      competitors: [
        {
          id: "comp-kirana-1",
          name: "Khatabook",
          type: "Direct",
          pricing: "Free core + paid add-ons",
          strengths: "Massive merchant trust & simple udhaar tracking",
          reviewPainPoints:
            "3.9★ reviews note heavy ad clutter and manual typing needed for itemized bills.",
          rating: "3.9 / 5",
        },
        {
          id: "comp-kirana-2",
          name: "Vyapar App",
          type: "Direct",
          pricing: "₹3,399 / year (~₹283/mo)",
          strengths: "Full GST & inventory suite",
          reviewPainPoints:
            "Too complex for fast counter rush; requires desktop or dedicated data entry.",
          rating: "4.1 / 5",
        },
      ],
      underservedOpportunities: [
        "Zero-typing Hindi/Hinglish voice note billing directly inside WhatsApp.",
        "Automated polite WhatsApp payment reminders with embedded UPI QR.",
      ],
      risksAndStrategies: [
        {
          id: "risk-k-1",
          title: "Low Willingness to Pay ₹399/mo",
          severity: "High",
          risk: "Free alternatives like Khatabook anchor merchants to ₹0 expectations.",
          mitigation:
            "Offer free basic voice-billing and charge ₹199–₹399/mo for automated credit recovery.",
          confidence: "High",
        },
        {
          id: "risk-k-2",
          title: "Background Shop Noise in Voice Notes",
          severity: "Medium",
          risk: "Noisy street counters can cause transcription errors on item prices.",
          mitigation:
            "Confirm parsed items in a 1-tap WhatsApp summary before sending to the customer.",
          confidence: "Needs Validation",
        },
      ],
      evidence: [
        {
          id: "ev-k-1",
          section: "competitors",
          claim: "Merchants abandon full POS apps during peak evening counter rush",
          sourceTitle: "Retail SMB Software Adoption Study",
          sourceUrl: "https://www.khatabook.com",
          snippet:
            "Over 65% of tier-2 kirana owners prefer WhatsApp voice notes over multi-screen billing forms.",
          confidence: "Medium",
        },
      ],
      validationPlaybook: {
        interviewScript: [
          "Show me how you record a customer's udhaar or bill during your busiest evening hour.",
          "Which app do you currently use, and what frustrates you about it?",
          "If you could speak '2kg atta, 1L tel Ramesh ji' on WhatsApp and get a PDF bill, would you use it daily?",
          "How much time or uncollected udhaar would it need to save to be worth ₹199/month?",
          "Can we test this in your shop for 3 days starting tomorrow?",
        ],
        landingPageTest: {
          headline: "Bolkar Bill Banayein — Seedha WhatsApp Par",
          subheadline: "No new app. Speak in Hindi, get instant itemized bills & udhaar reminders.",
          cta: "Start 14-Day Free Shop Trial",
          targetMetric: "10 out of 25 visited shops actively send ≥5 voice bills in week 1",
        },
        checklist: [
          {
            id: "chk-k-1",
            task: "Shadow 5 kirana owners in Vaishali Nagar, Jaipur for 30 mins each",
            channel: "In-shop field visit",
            done: false,
          },
          {
            id: "chk-k-2",
            task: "Run Wizard-of-Oz WhatsApp concierge for 5 shops for 7 days",
            channel: "WhatsApp Business",
            done: false,
          },
        ],
      },
      aiModelUsed: "Qwen/Qwen2.5-72B-Instruct",
      dataMode: "live-hf",
    },
  },
];

export async function getOrCreateDemoUser() {
  let user = await prisma.user.findUnique({
    where: { email: DEMO_EMAIL },
  });

  if (!user) {
    const passwordHash = await bcrypt.hash("demo-vyvsay-2026", 10);
    user = await prisma.user.create({
      data: {
        name: "Aarav (Demo Founder)",
        email: DEMO_EMAIL,
        passwordHash,
        isDemo: true,
      },
    });
  }

  const existingCount = await prisma.idea.count({
    where: { userId: user.id },
  });

  if (existingCount === 0) {
    for (const item of DEMO_IDEAS) {
      const assumptions: IdeaAssumptions = {
        targetLocation: item.targetLocation,
        pricePoint: item.pricePoint,
        incomeTier: item.incomeTier,
        rejectedCompetitorIds: [],
        approvedSections: {
          demographics: "approved",
          competitors: "pending",
          risks: "pending",
        },
        userNotes: {},
      };

      const created = await prisma.idea.create({
        data: {
          userId: user.id,
          title: item.title,
          description: item.description,
          targetLocation: item.targetLocation,
          targetSegment: item.targetSegment,
          pricePoint: item.pricePoint,
          incomeTier: item.incomeTier,
          capitalRequired: item.capitalRequired,
          viabilityScore: item.report.viabilityScore,
          demandScore: item.report.scores.demand,
          competitionGapScore: item.report.scores.competitionGap,
          purchasingPowerScore: item.report.scores.purchasingPower,
          executionRiskScore: item.report.scores.executionRisk,
          reportJson: JSON.stringify(item.report),
          assumptionsJson: JSON.stringify(assumptions),
          validationChecklistJson: JSON.stringify(item.report.validationPlaybook.checklist),
        },
      });

      // Seed one sample contextual Q&A message on the first idea
      if (item.title.includes("Tiffin")) {
        await prisma.qaMessage.createMany({
          data: [
            {
              ideaId: created.id,
              sectionKey: "competitors",
              sectionTitle: "Competitors & Review Intelligence",
              role: "user",
              content: "How can I beat EatFit's pricing without losing money on delivery?",
            },
            {
              ideaId: created.id,
              sectionKey: "competitors",
              sectionTitle: "Competitors & Review Intelligence",
              role: "assistant",
              content:
                "• **Batch Drop-offs:** Instead of single-order riders (₹45–₹60/order), partner with 2–3 co-living buildings in HSR Layout and drop 15 meals at once in a single insulated crate.\n• **Subscription Lock-in:** Sell 5-day or 20-day passes upfront to eliminate aggregator commissions (25–30%) that force EatFit's prices up.",
            },
          ],
        });
      }
    }
  }

  return user;
}
