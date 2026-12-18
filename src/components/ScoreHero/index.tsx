import { AlertTriangle, Download, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VERDICT_META } from "@/constants";
import type { ScoringResult } from "@/types";
import { formatCapLabel, openPrintableReport } from "@/utils";

interface ScoreHeroProps {
  result: ScoringResult;
  fileName: string;
}

export function ScoreHero({ result, fileName }: ScoreHeroProps) {
  const verdictMeta = VERDICT_META[result.verdict];

  return (
    <Card className="border-zinc-200/80 shadow-xs">
      <CardContent className="space-y-4 pt-6">
        {result.warning && (
          <Alert className="border-amber-200 bg-amber-50 text-amber-950">
            <AlertTriangle className="size-4 text-amber-700" />
            <AlertTitle>Code-only partial result</AlertTitle>
            <AlertDescription>{result.warning}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50">
              <span className={cn("text-3xl font-bold tracking-tight", verdictMeta.ringClass)}>
                {result.score}
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                out of 10
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={cn("border px-2.5 py-0.5 text-xs font-semibold", verdictMeta.badgeClass)}>
                  {result.verdict}
                </Badge>
                <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                  Rubric {result.rawScoreOutOf100}/100 &middot;{" "}
                  {result.analysisMode === "hybrid" ? "Hybrid score" : "Code-only partial"}
                </Badge>
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                {verdictMeta.headline}
              </h2>
              <p className="text-sm text-muted-foreground">
                {verdictMeta.description}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => openPrintableReport(result, fileName)}
            className="shrink-0"
          >
            <Download className="size-4" />
            Download report
          </Button>
        </div>

        {result.appliedCaps.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-900">
              <ShieldAlert className="size-4 text-rose-600" />
              Hard rubric caps applied
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.appliedCaps.map((capKey) => (
                <Badge
                  key={capKey}
                  variant="outline"
                  className="border-rose-200 bg-white text-xs text-rose-800"
                >
                  {formatCapLabel(capKey)}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
