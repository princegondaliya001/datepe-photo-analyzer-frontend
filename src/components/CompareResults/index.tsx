"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Download,
  Info,
  Scale,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FactorBreakdown } from "@/components/FactorBreakdown";
import { GuidanceCards } from "@/components/GuidanceCards";
import { ScoreHero } from "@/components/ScoreHero";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RANK_META, VERDICT_META } from "@/constants";
import type { CompareResult } from "@/types";
import {
  getComparedAdvantageSummary,
  getTieBreakerNote,
  openComparePrintableReport,
} from "@/utils";

interface CompareResultsProps {
  compareResult: CompareResult;
  previewMap: Map<string, string>;
}

export function CompareResults({
  compareResult,
  previewMap,
}: CompareResultsProps) {
  const [expandedRanks, setExpandedRanks] = useState<Record<number, boolean>>({});

  const toggleRank = (rank: number) => {
    setExpandedRanks((prev) => ({ ...prev, [rank]: !prev[rank] }));
  };

  const hasAnyTie = compareResult.rankedPhotos.some(
    (item, idx, arr) =>
      arr[idx + 1] !== undefined && arr[idx + 1].result.score === item.result.score
  );

  return (
    <div className="space-y-4">
      <Card className="border-zinc-200/80 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Trophy className="size-4 text-rose-600" />
                  3-Photo Ranking Summary
                </CardTitle>
                {hasAnyTie && (
                  <Badge
                    variant="outline"
                    className="gap-1 border-amber-200 bg-amber-50 text-xs text-amber-800"
                  >
                    <Scale className="size-3" />
                    Score tie broken by rubric &amp; face clarity
                  </Badge>
                )}
              </div>
              <CardDescription>{compareResult.summary}</CardDescription>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => openComparePrintableReport(compareResult)}
              className="shrink-0"
            >
              <Download className="size-4" />
              Download report
            </Button>
          </div>
        </CardHeader>
      </Card>

      {compareResult.rankedPhotos.map((item, index) => {
        const rankMeta = RANK_META[item.rank] ?? RANK_META[3];
        const verdictMeta = VERDICT_META[item.result.verdict];
        const thumbnailUrl = previewMap.get(item.label) ?? null;
        const tieBreakerNote = getTieBreakerNote(compareResult.rankedPhotos, index);
        const advantageNote = getComparedAdvantageSummary(
          compareResult.rankedPhotos,
          index
        );
        const isExpanded = Boolean(expandedRanks[item.rank]);

        return (
          <Card
            key={`${item.rank}-${item.label}`}
            className={cn("shadow-xs transition-colors", rankMeta.borderClass)}
          >
            <CardContent className="space-y-4 pt-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  {thumbnailUrl && (
                    <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumbnailUrl}
                        alt={item.fileName}
                        className="size-full object-cover"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={cn("border text-xs font-semibold", rankMeta.badgeClass)}>
                        {rankMeta.badgeLabel}
                      </Badge>
                      <Badge className={cn("border text-xs font-semibold", verdictMeta.badgeClass)}>
                        {item.result.verdict}
                      </Badge>
                    </div>

                    <p className="text-sm font-semibold text-foreground">
                      {item.label}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({item.fileName})
                      </span>
                    </p>

                    <p className="text-xs leading-relaxed text-zinc-700">
                      {item.rankReason}
                    </p>

                    {advantageNote && (
                      <p className="text-xs font-medium text-emerald-800">
                        {advantageNote}
                      </p>
                    )}

                    {tieBreakerNote && (
                      <p className="rounded-md border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-xs text-amber-900">
                        {tieBreakerNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <div className="text-left sm:text-right">
                    <div className={cn("text-2xl font-bold tabular-nums", verdictMeta.ringClass)}>
                      {item.result.score}/10
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Rubric {item.result.rawScoreOutOf100}/100
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => toggleRank(item.rank)}
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="size-3.5" />
                        Hide details
                      </>
                    ) : (
                      <>
                        <ChevronDown className="size-3.5" />
                        Full details
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {isExpanded && (
                <div className="space-y-4 border-t border-zinc-200/80 pt-4">
                  <ScoreHero result={item.result} fileName={item.fileName} />
                  <FactorBreakdown
                    factors={item.result.factors}
                    technicalSummary={item.result.technicalSummary}
                  />
                  <GuidanceCards
                    strengths={item.result.strengths}
                    weaknesses={item.result.weaknesses}
                    improvements={item.result.improvements}
                    fairnessNote={item.result.fairnessNote}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}

      <div className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs leading-relaxed text-zinc-600">
        <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" />
        <p>
          <span className="font-semibold text-zinc-800">
            Fairness &amp; Tie-break Rule:{" "}
          </span>
          {compareResult.fairnessNote} Ties on the rounded 1&ndash;10 score are
          broken by exact weighted rubric total (/100) and then face visibility.
        </p>
      </div>
    </div>
  );
}
