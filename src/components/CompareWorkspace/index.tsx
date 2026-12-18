"use client";

import { Layers, ListOrdered, Scale } from "lucide-react";
import { AnalysisLoader } from "@/components/AnalysisLoader";
import { CompareResults } from "@/components/CompareResults";
import { CompareUploader } from "@/components/CompareUploader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePhotoCompare } from "@/hooks/usePhotoCompare";

export function CompareWorkspace() {
  const {
    slots,
    result,
    previewMap,
    isAnalyzing,
    activeStepIndex,
    isReadyToCompare,
    error,
    setSlotFile,
    setMultipleFiles,
    clearSlot,
    comparePhotos,
    resetAll,
  } = usePhotoCompare();

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <CompareUploader
          slots={slots}
          isReadyToCompare={isReadyToCompare}
          isAnalyzing={isAnalyzing}
          error={error}
          onSelectSlotFile={setSlotFile}
          onSelectMultipleFiles={setMultipleFiles}
          onClearSlot={clearSlot}
          onCompare={comparePhotos}
          onResetAll={resetAll}
        />
      </div>

      <div className="space-y-5 lg:col-span-7">
        {isAnalyzing ? (
          <AnalysisLoader
            activeStepIndex={activeStepIndex}
            title="Scoring & Ranking All 3 Photos"
          />
        ) : result ? (
          <CompareResults compareResult={result} previewMap={previewMap} />
        ) : (
          <Card className="border-zinc-200/80 shadow-xs">
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <ListOrdered className="size-5" />
              </div>
              <CardTitle className="text-xl">
                Pick Your Strongest Profile Photo
              </CardTitle>
              <CardDescription>
                Add 3 candidate photos of the same person on the left. Every
                photo goes through the exact same Sharp + structured presentation
                rubric so the ranking is transparent and explainable.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4">
                <Layers className="mb-2 size-4 text-rose-600" />
                <p className="text-sm font-semibold text-foreground">
                  Independent 1&ndash;10 Scoring
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Each photo receives its own full 9-factor breakdown, verdict,
                  and improvement plan that you can expand inline.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4">
                <Scale className="mb-2 size-4 text-rose-600" />
                <p className="text-sm font-semibold text-foreground">
                  Transparent Tie-Breaking
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  When two photos share the same /10 score, exact /100 rubric
                  points and face visibility break the tie visibly.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
