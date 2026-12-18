"use client";

import { useCallback, useEffect, useState } from "react";
import { ANALYSIS_STEPS } from "@/constants";

export function useAnalysisSteps(isAnalyzing: boolean) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (!isAnalyzing) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveStepIndex((prev) =>
        prev < ANALYSIS_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 900);

    return () => window.clearInterval(intervalId);
  }, [isAnalyzing]);

  const resetSteps = useCallback(() => {
    setActiveStepIndex(0);
  }, []);

  return { activeStepIndex, resetSteps };
}
