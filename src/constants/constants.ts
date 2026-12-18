import type { AnalysisStepMeta, Verdict, WeightedGroupKey } from "@/types";

export const APP_CONFIG = {
  name: "DatePe Photo Analyzer",
  tagline: "Hybrid dating-profile photo coaching without bias or storage",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
    "http://localhost:4000",
} as const;

export const API_ENDPOINTS = {
  analyze: "/analyze",
  compare: "/analyze/compare",
  health: "/health",
} as const;

export const UPLOAD_RULES = {
  maxFileSizeBytes: 8 * 1024 * 1024,
  maxFileSizeLabel: "8 MB",
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
  allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"] as const,
  rejectedHeicExtensions: [".heic", ".heif"] as const,
  acceptedInputAttribute: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
} as const;

export const VERDICT_META: Record<
  Verdict,
  {
    badgeClass: string;
    ringClass: string;
    headline: string;
    description: string;
  }
> = {
  "Good to use": {
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    ringClass: "stroke-emerald-600 text-emerald-700",
    headline: "Strong primary or featured profile photo",
    description: "Clear presentation, reliable lighting, and clean framing.",
  },
  "Use with changes": {
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    ringClass: "stroke-amber-500 text-amber-700",
    headline: "Usable with quick edits or a cleaner crop",
    description: "Fix the highlighted factors to lift this toward an 8/10+.",
  },
  "Do not use": {
    badgeClass: "border-rose-200 bg-rose-50 text-rose-800",
    ringClass: "stroke-rose-600 text-rose-700",
    headline: "Replace before using on a dating profile",
    description: "A hard visibility, obstruction, group, or safety gate triggered.",
  },
};

export const WEIGHTED_GROUP_LABELS: Record<WeightedGroupKey, string> = {
  faceVisibility: "Face Visibility",
  lightingBlurResolution: "Lighting, Blur & Resolution",
  expressionAndEyeContact: "Expression & Eye Contact",
  compositionAndFraming: "Composition & Framing",
  background: "Background",
  obstructionsOrGroup: "Obstructions / Group",
  authenticity: "Authenticity (Heavy Edits)",
  safetyGate: "Safety Gate (Unweighted)",
};

export const CAP_LABELS: Record<string, string> = {
  noClearFace: "No clear face detected (capped at 4/10)",
  groupPhoto: "Group photo ambiguity (capped at 4/10)",
  sunglassesOrFaceMask: "Sunglasses or face-hiding mask (capped at 4/10)",
  severeBlur: "Severe motion/focus blur",
  veryLowResolution: "Very low image resolution",
  safetyFlag: "Moderation/safety gate triggered (Do not use)",
};

export const ANALYSIS_STEPS: readonly AnalysisStepMeta[] = [
  {
    id: "validate",
    title: "Checking format & stripping metadata",
    detail: "Confirming JPEG/PNG/WebP size limits and removing EXIF data.",
  },
  {
    id: "sharp",
    title: "Measuring pixel sharpness & exposure",
    detail: "Running Laplacian blur, luminance histogram, and contrast checks.",
  },
  {
    id: "vision",
    title: "Reading framing & presentation cues",
    detail: "Extracting structured signals without facial recognition.",
  },
  {
    id: "rubric",
    title: "Calculating weighted 1-10 rubric score",
    detail: "Applying deterministic weights, fairness rules, and hard caps.",
  },
];

export const EMPTY_STATE_PILLARS = [
  {
    title: "Hybrid, Not Guesswork",
    description:
      "Real pixel metrics from Sharp plus structured visual signals feed one transparent weighted rubric.",
  },
  {
    title: "Zero Bias Scoring",
    description:
      "Normal glasses, hijab, turban, caps, and natural skin tones are never penalized.",
  },
  {
    title: "Ephemeral & Private",
    description:
      "Photos are processed in memory, stripped of EXIF data, and never stored or identified.",
  },
] as const;

export const COMPARE_SLOT_LABELS = ["Photo 1", "Photo 2", "Photo 3"] as const;

export const RANK_META: Record<
  number,
  { badgeLabel: string; badgeClass: string; borderClass: string }
> = {
  1: {
    badgeLabel: "#1 Best Pick",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    borderClass: "border-emerald-300/80 bg-emerald-50/15",
  },
  2: {
    badgeLabel: "#2 Runner-Up",
    badgeClass: "border-zinc-200 bg-zinc-100 text-zinc-800",
    borderClass: "border-zinc-200/90",
  },
  3: {
    badgeLabel: "#3 Third Place",
    badgeClass: "border-zinc-200 bg-zinc-50 text-zinc-600",
    borderClass: "border-zinc-200/80",
  },
};
