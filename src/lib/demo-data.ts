import { APP_DESCRIPTION, APP_NAME, PLAN_CATALOG } from "@/lib/constants";
import type {
  AdminDashboardData,
  Charity,
  DashboardData,
  DrawSummary,
} from "@/lib/types";

export const charityDirectory: Charity[] = [
  {
    id: "charity-rainline",
    slug: "rainline-foundation",
    name: "Rainline Foundation",
    summary:
      "Funds clean-water access and resilient infrastructure in drought-prone communities.",
    mission:
      "Rainline Foundation helps villages build dependable water access with filtration, recharge wells, and women's leadership programs.",
    impactMetric: "18,400 people reached with fresh-water projects",
    contributionPercentage: 18,
    countryCode: "IN",
    category: "Water Access",
    featured: true,
    spotlightQuote:
      "Every new member helps us unlock practical, visible change in places that rarely receive consistent funding.",
    heroGradient: "from-[#12343b] via-[#246a73] to-[#f0f4f1]",
    imageHint: "Water-led impact",
    logoLetter: "R",
  },
  {
    id: "charity-brightpath",
    slug: "brightpath-youth",
    name: "Brightpath Youth",
    summary:
      "Supports coaching, scholarships, and mental health care for young athletes and students.",
    mission:
      "Brightpath Youth pairs academic grants with performance mentoring to keep young people in education and sport.",
    impactMetric: "1,260 scholarship months funded last year",
    contributionPercentage: 14,
    countryCode: "GB",
    category: "Youth Mobility",
    featured: false,
    spotlightQuote:
      "Small, reliable contributions are more powerful than one-off campaigns because they let us plan boldly.",
    heroGradient: "from-[#3d315b] via-[#5f4bb6] to-[#f8efe7]",
    imageHint: "Youth and growth",
    logoLetter: "B",
  },
  {
    id: "charity-skyharbor",
    slug: "skyharbor-health",
    name: "Skyharbor Health",
    summary:
      "Delivers mobile clinics and emergency care support in underserved regions.",
    mission:
      "Skyharbor Health equips local response teams with telemedicine, diagnostics, and reliable delivery chains.",
    impactMetric: "92 mobile clinic days delivered this quarter",
    contributionPercentage: 12,
    countryCode: "AE",
    category: "Health Access",
    featured: false,
    spotlightQuote:
      "Predictable funding means medicine arrives before a crisis becomes a tragedy.",
    heroGradient: "from-[#241623] via-[#5e4352] to-[#f7efe8]",
    imageHint: "Care and logistics",
    logoLetter: "S",
  },
];

export const featuredCharity =
  charityDirectory.find((charity) => charity.featured) ?? charityDirectory[0];

export const drawSpotlight: DrawSummary = {
  id: "draw-2026-03",
  drawMonth: "2026-03",
  mode: "algorithmic",
  status: "published",
  winningNumbers: [8, 13, 22, 31, 40],
  eligibleSubscriberCount: 184,
  monthlyEquivalentRevenue: 5336,
  rolloverFromPrevious: 1200,
  prizePool: 3868,
  prizeBreakdown: [
    { tier: "match_5", allocation: 2320.8, winnerCount: 0, prizePerWinner: 0 },
    { tier: "match_4", allocation: 967, winnerCount: 2, prizePerWinner: 483.5 },
    { tier: "match_3", allocation: 580.2, winnerCount: 6, prizePerWinner: 96.7 },
  ],
  entries: [
    {
      userId: "demo-user-1",
      scores: [8, 13, 22, 29, 40],
      matchedCount: 4,
      winningNumbers: [8, 13, 22, 31, 40],
      tier: "match_4",
    },
  ],
};

export const marketingStats = [
  { label: "Guaranteed charity contribution", value: "10% minimum" },
  { label: "Draw cadence", value: "Monthly" },
  { label: "Supported causes", value: "Water, health, youth" },
  { label: "Score format", value: "Last 5 Stableford rounds" },
];

export const marketingNarrative = {
  name: APP_NAME,
  description: APP_DESCRIPTION,
  heroTitle: "Join a club built around impact first, rewards second.",
  heroBody:
    "Every membership contributes to a cause you choose, turns your recent form into a draw entry, and keeps the experience elegant, transparent, and modern.",
  monthlyMechanics: [
    "Choose a charity and set your contribution percentage during signup.",
    "Keep your last five Stableford scores current.",
    "Stay active on a monthly or yearly plan.",
    "Enter the monthly draw automatically once you have five valid scores.",
  ],
};

export const demoDashboardData: DashboardData = {
  profile: {
    id: "demo-user",
    email: "member@fairwayforward.test",
    fullName: "Demo Subscriber",
    role: "subscriber",
    charityId: featuredCharity.id,
    charityName: featuredCharity.name,
    contributionPercentage: 14,
    extraContributionPercentage: 4,
  },
  subscription: {
    id: "sub-demo",
    planId: PLAN_CATALOG[0].id,
    interval: "monthly",
    status: "active",
    amount: PLAN_CATALOG[0].amount,
    currency: PLAN_CATALOG[0].currency,
    renewalDate: "2026-04-28",
    contributionPercentage: 14,
    extraContributionPercentage: 4,
    stripeCustomerId: null,
    stripeSubscriptionId: null,
  },
  scores: [
    { id: "score-1", userId: "demo-user", score: 36, playedAt: "2026-03-28" },
    { id: "score-2", userId: "demo-user", score: 31, playedAt: "2026-03-17" },
    { id: "score-3", userId: "demo-user", score: 22, playedAt: "2026-03-10" },
    { id: "score-4", userId: "demo-user", score: 13, playedAt: "2026-03-04" },
    { id: "score-5", userId: "demo-user", score: 8, playedAt: "2026-02-26" },
  ],
  participation: {
    eligibleForNextDraw: true,
    drawMonth: "2026-04",
    lastPublishedDrawMonth: "2026-03",
    currentNumbers: [36, 31, 22, 13, 8],
    totalEntries: 4,
    totalWins: 1,
  },
  winnings: {
    totalWon: 483.5,
    pendingPayouts: 483.5,
    lastWinTier: "match_4",
    payouts: [
      {
        id: "payout-demo",
        claimId: "claim-demo",
        amount: 483.5,
        currency: "GBP",
        status: "pending",
        paidAt: null,
      },
    ],
  },
};

export const demoAdminData: AdminDashboardData = {
  analytics: {
    totalUsers: 241,
    activeSubscribers: 184,
    monthlyEquivalentRevenue: 5336,
    totalPrizePool: 3868,
    totalCharityContributions: 1280,
    drawsPublished: 4,
    pendingClaims: 3,
  },
  charities: charityDirectory,
  subscriptions: demoDashboardData.subscription
    ? [demoDashboardData.subscription]
    : [],
  draws: [drawSpotlight],
  claims: [
    {
      id: "claim-demo",
      drawId: drawSpotlight.id,
      userId: "demo-user",
      tier: "match_4",
      status: "pending",
      proofUrl: null,
      note: "Uploaded screenshot pending review.",
      submittedAt: "2026-03-29T09:00:00.000Z",
    },
  ],
  recentScores: demoDashboardData.scores,
  users: [
    {
      id: "demo-admin",
      email: "admin@fairwayforward.test",
      fullName: "Demo Admin",
      role: "admin",
      subscriptionStatus: "active",
    },
    {
      id: "demo-user",
      email: "member@fairwayforward.test",
      fullName: "Demo Subscriber",
      role: "subscriber",
      subscriptionStatus: "active",
    },
  ],
};
