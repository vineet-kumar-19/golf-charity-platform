export const APP_ROLES = ["visitor", "subscriber", "admin"] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const SUBSCRIPTION_INTERVALS = ["monthly", "yearly"] as const;
export type SubscriptionInterval = (typeof SUBSCRIPTION_INTERVALS)[number];

export const SUBSCRIPTION_STATUSES = [
  "active",
  "inactive",
  "renewal_due",
  "cancelled",
  "lapsed",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const DRAW_MODES = ["random", "algorithmic"] as const;
export type DrawMode = (typeof DRAW_MODES)[number];

export const DRAW_STATUSES = [
  "draft",
  "simulated",
  "published",
  "archived",
] as const;
export type DrawStatus = (typeof DRAW_STATUSES)[number];

export const PRIZE_TIERS = ["match_5", "match_4", "match_3"] as const;
export type PrizeTier = (typeof PRIZE_TIERS)[number];

export const CLAIM_STATUSES = ["pending", "approved", "rejected"] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export const PAYOUT_STATUSES = ["pending", "paid"] as const;
export type PayoutStatus = (typeof PAYOUT_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "signup_welcome",
  "subscription_started",
  "subscription_renewal_due",
  "draw_published",
  "winner_alert",
  "claim_approved",
  "claim_rejected",
  "payout_completed",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface Charity {
  id: string;
  slug: string;
  name: string;
  summary: string;
  mission: string;
  impactMetric: string;
  contributionPercentage: number;
  countryCode: string;
  category: string;
  featured: boolean;
  spotlightQuote: string;
  heroGradient: string;
  imageHint: string;
  logoLetter: string;
}

export interface SubscriptionPlan {
  id: string;
  slug: string;
  name: string;
  interval: SubscriptionInterval;
  amount: number;
  currency: string;
  description: string;
  stripePriceId?: string;
}

export interface SubscriptionSnapshot {
  id: string;
  planId: string;
  interval: SubscriptionInterval;
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  renewalDate: string | null;
  contributionPercentage: number;
  extraContributionPercentage: number;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
}

export interface ScoreEntry {
  id: string;
  userId: string;
  score: number;
  playedAt: string;
  createdAt?: string;
}

export interface DrawEntrySnapshot {
  userId: string;
  scores: number[];
  matchedCount: number;
  winningNumbers: number[];
  tier: PrizeTier | null;
}

export interface DrawPrizeBreakdown {
  tier: PrizeTier;
  allocation: number;
  winnerCount: number;
  prizePerWinner: number;
}

export interface DrawSummary {
  id: string;
  drawMonth: string;
  mode: DrawMode;
  status: DrawStatus;
  winningNumbers: number[];
  eligibleSubscriberCount: number;
  monthlyEquivalentRevenue: number;
  rolloverFromPrevious: number;
  prizePool: number;
  prizeBreakdown: DrawPrizeBreakdown[];
  entries: DrawEntrySnapshot[];
}

export interface WinnerClaim {
  id: string;
  drawId: string;
  userId: string;
  tier: PrizeTier;
  status: ClaimStatus;
  proofUrl?: string | null;
  note?: string | null;
  submittedAt: string;
}

export interface PayoutRecord {
  id: string;
  claimId: string;
  amount: number;
  currency: string;
  status: PayoutStatus;
  paidAt?: string | null;
}

export interface ParticipationSummary {
  eligibleForNextDraw: boolean;
  drawMonth: string;
  lastPublishedDrawMonth?: string | null;
  currentNumbers: number[];
  totalEntries: number;
  totalWins: number;
}

export interface WinningsOverview {
  totalWon: number;
  pendingPayouts: number;
  lastWinTier?: PrizeTier | null;
  payouts: PayoutRecord[];
}

export interface DashboardData {
  profile: {
    id: string;
    email: string;
    fullName: string;
    role: AppRole;
    charityId: string | null;
    charityName: string | null;
    contributionPercentage: number;
    extraContributionPercentage: number;
  };
  subscription: SubscriptionSnapshot | null;
  scores: ScoreEntry[];
  participation: ParticipationSummary;
  winnings: WinningsOverview;
}

export interface AdminAnalytics {
  totalUsers: number;
  activeSubscribers: number;
  monthlyEquivalentRevenue: number;
  totalPrizePool: number;
  totalCharityContributions: number;
  drawsPublished: number;
  pendingClaims: number;
}

export interface AdminDashboardData {
  analytics: AdminAnalytics;
  charities: Charity[];
  subscriptions: SubscriptionSnapshot[];
  draws: DrawSummary[];
  claims: WinnerClaim[];
  recentScores: ScoreEntry[];
  users: Array<{
    id: string;
    email: string;
    fullName: string;
    role: AppRole;
    subscriptionStatus: SubscriptionStatus | null;
  }>;
}

export interface BillingCheckoutInput {
  userId: string;
  email: string;
  plan: SubscriptionPlan;
  charityId: string;
  contributionPercentage: number;
  extraContributionPercentage: number;
  successUrl: string;
  cancelUrl: string;
}

export interface BillingPortalInput {
  customerId: string;
  returnUrl: string;
}

export interface BillingProvider {
  createCheckoutSession(input: BillingCheckoutInput): Promise<{ url: string }>;
  createBillingPortalSession(input: BillingPortalInput): Promise<{ url: string }>;
}

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  notificationType: NotificationType;
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<{ id: string; delivered: boolean }>;
}
