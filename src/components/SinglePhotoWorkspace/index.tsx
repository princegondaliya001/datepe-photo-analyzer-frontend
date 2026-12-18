"use client";

import { AnalysisLoader } from "@/components/AnalysisLoader";
import { EmptyStatePanel } from "@/components/EmptyStatePanel";
import { FactorBreakdown } from "@/components/FactorBreakdown";
import { GuidanceCards } from "@/components/GuidanceCards";
import { PhotoUploader } from "@/components/PhotoUploader";
import { ScoreHero } from "@/components/ScoreHero";
import { usePhotoAnalyzer } from "@/hooks/usePhotoAnalyzer";

export function SinglePhotoWorkspace() {
  const {
    selectedFile,
    previewUrl,
    previewDimensions,
    result,
    isAnalyzing,
    activeStepIndex,
    error,
    selectFile,
    analyzePhoto,
    reset,
  } = usePhotoAnalyzer();

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <PhotoUploader
          selectedFile={selectedFile}
          previewUrl={previewUrl}
          previewDimensions={previewDimensions}
          isAnalyzing={isAnalyzing}
          error={error}
          onSelectFile={selectFile}
          onAnalyze={analyzePhoto}
          onReset={reset}
        />
      </div>

      <div className="space-y-5 lg:col-span-7">
        {isAnalyzing ? (
          <AnalysisLoader activeStepIndex={activeStepIndex} />
        ) : result ? (
          <>
            <ScoreHero
              result={result}
              fileName={selectedFile?.name ?? "profile-photo"}
            />
            <FactorBreakdown
              factors={result.factors}
              technicalSummary={result.technicalSummary}
            />
            <GuidanceCards
              strengths={result.strengths}
              weaknesses={result.weaknesses}
              improvements={result.improvements}
              fairnessNote={result.fairnessNote}
            />
          </>
        ) : (
          <EmptyStatePanel />
        )}
      </div>
    </div>
  );
}
