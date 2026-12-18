import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { WEIGHTED_GROUP_LABELS } from "@/constants";
import type { FactorBreakdownItem, TechnicalMetrics } from "@/types";
import { getScoreAccentClass } from "@/utils";

interface FactorBreakdownProps {
  factors: FactorBreakdownItem[];
  technicalSummary: TechnicalMetrics;
}

export function FactorBreakdown({
  factors,
  technicalSummary,
}: FactorBreakdownProps) {
  const metricCells = [
    {
      label: "Resolution",
      value: `${technicalSummary.width} × ${technicalSummary.height} px (${technicalSummary.megapixels.toFixed(2)} MP)`,
    },
    {
      label: "Aspect Ratio",
      value: `${technicalSummary.aspectRatio.toFixed(2)}:1`,
    },
    {
      label: "Blur Variance",
      value: technicalSummary.blurLaplacianVariance.toFixed(1),
    },
    {
      label: "Mean Luminance",
      value: `${technicalSummary.meanLuminance.toFixed(1)} / 255`,
    },
    {
      label: "Dynamic Range",
      value: technicalSummary.dynamicRange.toFixed(1),
    },
    {
      label: "Clipped Highlights",
      value: `${(technicalSummary.clippedHighlightsRatio * 100).toFixed(1)}%`,
    },
    {
      label: "Clipped Shadows",
      value: `${(technicalSummary.clippedShadowsRatio * 100).toFixed(1)}%`,
    },
    {
      label: "Center/Edge Contrast",
      value: `${technicalSummary.centerToEdgeContrastRatio.toFixed(2)}×`,
    },
  ];

  return (
    <Card className="border-zinc-200/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          9-Factor Breakdown &amp; Rubric Mapping
        </CardTitle>
        <CardDescription>
          Each displayed factor maps explicitly to our 7 weighted rubric buckets
          (or the unweighted safety gate).
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {factors.map((factor) => {
            const groupLabel =
              WEIGHTED_GROUP_LABELS[factor.weightedGroup] ??
              factor.weightedGroup;

            return (
              <div
                key={factor.key}
                className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-3.5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {factor.label}
                      </p>
                      <Badge
                        variant="secondary"
                        className="mt-1 text-[11px] font-normal text-muted-foreground"
                      >
                        {groupLabel} &middot;{" "}
                        {factor.weightPercent > 0
                          ? `${factor.weightPercent}% weight`
                          : "Gate only"}
                      </Badge>
                    </div>
                    <span
                      className={cn(
                        "text-sm font-bold tabular-nums",
                        getScoreAccentClass(factor.scoreOutOf10)
                      )}
                    >
                      {factor.scoreOutOf10}/10
                    </span>
                  </div>

                  <Progress value={factor.scoreOutOf100} className="h-1.5" />
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                  {factor.summary}
                </p>
              </div>
            );
          })}
        </div>

        <Separator />

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Raw Code-Measured Signals (Sharp)
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {metricCells.map((cell) => (
              <div
                key={cell.label}
                className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3 py-2"
              >
                <p className="text-[11px] text-muted-foreground">{cell.label}</p>
                <p className="mt-0.5 text-xs font-semibold text-foreground tabular-nums">
                  {cell.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
