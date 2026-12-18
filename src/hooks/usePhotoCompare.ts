"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { normalizeUnknownError, parseApiErrorMessage } from "@/common";
import {
  API_ENDPOINTS,
  APP_CONFIG,
  COMPARE_SLOT_LABELS,
} from "@/constants";
import { useAnalysisSteps } from "@/hooks/useAnalysisSteps";
import type { CompareResult, CompareSlot } from "@/types";
import { validateImageFile } from "@/utils";

function createInitialSlots(): CompareSlot[] {
  return COMPARE_SLOT_LABELS.map((label, slotIndex) => ({
    slotIndex,
    label,
    file: null,
    previewUrl: null,
    error: null,
  }));
}

export function usePhotoCompare() {
  const [slots, setSlots] = useState<CompareSlot[]>(createInitialSlots);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const urlsRef = useRef<string[]>([]);
  const { activeStepIndex, resetSteps } = useAnalysisSteps(isAnalyzing);

  const registerUrl = (url: string) => {
    urlsRef.current.push(url);
  };

  useEffect(() => {
    const trackedUrls = urlsRef.current;
    return () => {
      for (const url of trackedUrls) {
        URL.revokeObjectURL(url);
      }
      abortControllerRef.current?.abort();
    };
  }, []);

  const setSlotFile = useCallback((slotIndex: number, file: File | null) => {
    if (!file) {
      return;
    }

    const validationError = validateImageFile(file);

    setSlots((prev) =>
      prev.map((slot) => {
        if (slot.slotIndex !== slotIndex) {
          return slot;
        }
        if (validationError) {
          return {
            ...slot,
            file: null,
            previewUrl: null,
            error: validationError,
          };
        }
        const nextUrl = URL.createObjectURL(file);
        registerUrl(nextUrl);
        return {
          ...slot,
          file,
          previewUrl: nextUrl,
          error: null,
        };
      })
    );
    setResult(null);
    setError(null);
  }, []);

  const setMultipleFiles = useCallback((files: FileList | File[]) => {
    const picked = Array.from(files).slice(0, COMPARE_SLOT_LABELS.length);
    if (picked.length === 0) {
      return;
    }

    setSlots((prev) =>
      prev.map((slot, index) => {
        const candidate = picked[index];
        if (!candidate) {
          return slot;
        }
        const validationError = validateImageFile(candidate);
        if (validationError) {
          return {
            ...slot,
            file: null,
            previewUrl: null,
            error: validationError,
          };
        }
        const nextUrl = URL.createObjectURL(candidate);
        registerUrl(nextUrl);
        return {
          ...slot,
          file: candidate,
          previewUrl: nextUrl,
          error: null,
        };
      })
    );
    setResult(null);
    setError(null);
  }, []);

  const clearSlot = useCallback((slotIndex: number) => {
    setSlots((prev) =>
      prev.map((slot) =>
        slot.slotIndex === slotIndex
          ? { ...slot, file: null, previewUrl: null, error: null }
          : slot
      )
    );
    setResult(null);
    setError(null);
  }, []);

  const isReadyToCompare = useMemo(
    () => slots.every((slot) => slot.file !== null && slot.error === null),
    [slots]
  );

  const comparePhotos = useCallback(async () => {
    if (!isReadyToCompare) {
      setError("Please upload 3 valid photos before comparing.");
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
      for (const slot of slots) {
        if (slot.file) {
          formData.append("photos", slot.file);
        }
      }

      const response = await fetch(
        `${APP_CONFIG.apiBaseUrl}${API_ENDPOINTS.compare}`,
        {
          method: "POST",
          body: formData,
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        const message = await parseApiErrorMessage(
          response,
          "Comparison failed"
        );
        throw new Error(message);
      }

      const data = (await response.json()) as CompareResult;
      setResult(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(
        normalizeUnknownError(
          err,
          "Unable to reach the compare endpoint. Make sure the backend server is running."
        )
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [isReadyToCompare, resetSteps, slots]);

  const resetAll = useCallback(() => {
    abortControllerRef.current?.abort();
    setSlots(createInitialSlots());
    setResult(null);
    setError(null);
    resetSteps();
    setIsAnalyzing(false);
  }, [resetSteps]);

  const previewMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const slot of slots) {
      if (slot.file && slot.previewUrl) {
        map.set(slot.label, slot.previewUrl);
      }
    }
    return map;
  }, [slots]);

  return {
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
  };
}
