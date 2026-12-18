"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { normalizeUnknownError, parseApiErrorMessage } from "@/common";
import { API_ENDPOINTS, APP_CONFIG } from "@/constants";
import { useAnalysisSteps } from "@/hooks/useAnalysisSteps";
import type { ScoringResult } from "@/types";
import { validateImageFile } from "@/utils";

interface ImageDimensions {
  width: number;
  height: number;
}

export function usePhotoAnalyzer() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewDimensions, setPreviewDimensions] = useState<ImageDimensions | null>(null);
  const [result, setResult] = useState<ScoringResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { activeStepIndex, resetSteps } = useAnalysisSteps(isAnalyzing);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      abortControllerRef.current?.abort();
    };
  }, [previewUrl]);

  const selectFile = useCallback((file: File | null) => {
    if (!file) {
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);
    setPreviewDimensions(null);
    setResult(null);
    setError(null);

    const img = new window.Image();
    img.onload = () => {
      setPreviewDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = nextUrl;
  }, []);

  const analyzePhoto = useCallback(async () => {
    if (!selectedFile) {
      setError("Please select a photo before starting the analysis.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    resetSteps();
    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("photo", selectedFile);

      const response = await fetch(
        `${APP_CONFIG.apiBaseUrl}${API_ENDPOINTS.analyze}`,
        {
          method: "POST",
          body: formData,
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        const message = await parseApiErrorMessage(
          response,
          "Photo analysis failed"
        );
        throw new Error(message);
      }

      const data = (await response.json()) as ScoringResult;
      setResult(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(
        normalizeUnknownError(
          err,
          "Unable to reach the analyzer API. Make sure the backend server is running."
        )
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [resetSteps, selectedFile]);

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    setSelectedFile(null);
    setPreviewUrl(null);
    setPreviewDimensions(null);
    setResult(null);
    setError(null);
    resetSteps();
    setIsAnalyzing(false);
  }, [resetSteps]);

  return {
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
  };
}
