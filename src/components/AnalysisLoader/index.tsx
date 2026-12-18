import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ANALYSIS_STEPS } from "@/constants";

interface AnalysisLoaderProps {
  activeStepIndex: number;
  title?: string;
}

export function AnalysisLoader({
  activeStepIndex,
  title = "Evaluating Your Photo",
}: AnalysisLoaderProps) {
  return (
    <div className="space-y-4">
      <Card className="border-zinc-200/80 shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Loader2 className="size-4 animate-spin text-rose-600" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {ANALYSIS_STEPS.map((step, index) => {
            const isDone = index < activeStepIndex;
            const isCurrent = index === activeStepIndex;

            return (
              <div
                key={step.id}
                className={cn(
                  "flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors",
                  isCurrent
                    ? "border-rose-200 bg-rose-50/50"
                    : isDone
                      ? "border-emerald-200/70 bg-emerald-50/40"
                      : "border-zinc-200/60 bg-zinc-50/40 opacity-60"
                )}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="size-4 text-emerald-600" />
                  ) : isCurrent ? (
                    <Loader2 className="size-4 animate-spin text-rose-600" />
                  ) : (
                    <span className="block size-4 rounded-full border border-zinc-300" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {step.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{step.detail}</p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="border-zinc-200/80 shadow-xs">
        <CardContent className="space-y-4 pt-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-7 w-36 rounded-full" />
          </div>
          <Skeleton className="h-3 w-full" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
