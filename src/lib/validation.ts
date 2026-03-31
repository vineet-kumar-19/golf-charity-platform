import { z } from "zod";

import {
  MAX_SCORE,
  MINIMUM_CONTRIBUTION_PERCENTAGE,
  MIN_SCORE,
} from "@/lib/constants";

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export const signupSchema = loginSchema.extend({
  fullName: z.string().min(2).max(120),
  charityId: z.string().min(1),
  planInterval: z.enum(["monthly", "yearly"]),
  contributionPercentage: z.coerce
    .number()
    .min(MINIMUM_CONTRIBUTION_PERCENTAGE)
    .max(100),
  extraContributionPercentage: z.coerce.number().min(0).max(90).default(0),
});

export const scoreEntrySchema = z.object({
  score: z.coerce.number().int().min(MIN_SCORE).max(MAX_SCORE),
  playedAt: z.string().min(1),
});

export const charitySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(120),
  summary: z.string().min(20).max(240),
  mission: z.string().min(30).max(600),
  impactMetric: z.string().min(5).max(120),
  contributionPercentage: z.coerce
    .number()
    .min(MINIMUM_CONTRIBUTION_PERCENTAGE)
    .max(100),
  countryCode: z.string().min(2).max(3),
  category: z.string().min(2).max(80),
  featured: z.coerce.boolean().default(false),
  spotlightQuote: z.string().min(10).max(240),
  heroGradient: z.string().min(5).max(120),
  imageHint: z.string().min(3).max(80),
  logoLetter: z.string().min(1).max(2),
});

export const drawSimulationSchema = z.object({
  drawMonth: z.string().regex(/^\d{4}-\d{2}$/),
  mode: z.enum(["random", "algorithmic"]),
  seed: z.string().max(120).optional(),
});

export const claimSchema = z.object({
  drawId: z.string().min(1),
  tier: z.enum(["match_5", "match_4", "match_3"]),
  proofUrl: z.url().or(z.literal("")).optional(),
  note: z.string().max(500).optional(),
});

export const claimReviewSchema = z.object({
  claimId: z.string().min(1),
  status: z.enum(["approved", "rejected"]),
});

export const payoutSchema = z.object({
  payoutId: z.string().min(1),
  status: z.enum(["pending", "paid"]),
});
