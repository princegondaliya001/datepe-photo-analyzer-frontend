export type Verdict = "Good to use" | "Use with changes" | "Do not use";

export type AnalysisMode = "hybrid" | "code-only";

export type DisplayedFactorKey =
  | "faceVisibility"
  | "lighting"
  | "blurResolution"
  | "expressionAndEyeContact"
  | "compositionAndFraming"
  | "background"
  | "obstructionsOrGroup"
  | "authenticity"
  | "safety";

export type WeightedGroupKey =
  | "faceVisibility"
  | "lightingBlurResolution"
  | "expressionAndEyeContact"
  | "compositionAndFraming"
  | "background"
  | "obstructionsOrGroup"
  | "authenticity"
  | "safetyGate";

export interface TechnicalMetrics {
  width: number;
  height: number;
  aspectRatio: number;
  megapixels: number;
  blurLaplacianVariance: number;
  meanLuminance: number;
  dynamicRange: number;
  clippedHighlightsRatio: number;
  clippedShadowsRatio: number;
  centerToEdgeContrastRatio: number;
}

export interface FactorBreakdownItem {
  key: DisplayedFactorKey;
  label: string;
  scoreOutOf10: number;
  scoreOutOf100: number;
  weightedGroup: WeightedGroupKey;
  weightPercent: number;
  summary: string;
}

export interface ScoringResult {
  analysisMode: AnalysisMode;
  warning: string | null;
  score: number;
  rawScoreOutOf100: number;
  verdict: Verdict;
  appliedCaps: string[];
  factors: FactorBreakdownItem[];
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  fairnessNote: string;
  technicalSummary: TechnicalMetrics;
}

export interface RankedPhotoItem {
  rank: number;
  label: string;
  fileName: string;
  result: ScoringResult;
  rankReason: string;
}

export interface CompareResult {
  rankedPhotos: RankedPhotoItem[];
  summary: string;
  fairnessNote: string;
}

export interface ApiErrorPayload {
  success?: boolean;
  error?: string;
}

export interface AnalysisStepMeta {
  id: string;
  title: string;
  detail: string;
}

export interface CompareSlot {
  slotIndex: number;
  label: string;
  file: File | null;
  previewUrl: string | null;
  error: string | null;
}
