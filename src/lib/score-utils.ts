import {
  MAX_SCORE,
  MIN_SCORE,
  SCORES_REQUIRED_FOR_DRAW,
} from "@/lib/constants";
import type { ScoreEntry } from "@/lib/types";

export function sortScoresDescending<T extends Pick<ScoreEntry, "playedAt">>(
  scores: T[],
) {
  return [...scores].sort((left, right) =>
    right.playedAt.localeCompare(left.playedAt),
  );
}

export function clampToLatestScores<T extends Pick<ScoreEntry, "playedAt">>(
  scores: T[],
  max = SCORES_REQUIRED_FOR_DRAW,
) {
  return sortScoresDescending(scores).slice(0, max);
}

export function ensureScoreWithinRange(score: number) {
  if (score < MIN_SCORE || score > MAX_SCORE) {
    throw new Error(`Scores must be between ${MIN_SCORE} and ${MAX_SCORE}.`);
  }
}

export function isEligibleForDraw(scores: Array<Pick<ScoreEntry, "score">>) {
  return (
    scores.length === SCORES_REQUIRED_FOR_DRAW &&
    scores.every(({ score }) => score >= MIN_SCORE && score <= MAX_SCORE)
  );
}
