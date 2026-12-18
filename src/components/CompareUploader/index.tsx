"use client";

import { type ChangeEvent, type DragEvent, useRef, useState } from "react";
import { AlertCircle, Images, RotateCcw, Sparkles, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UPLOAD_RULES } from "@/constants";
import type { CompareSlot } from "@/types";
import { formatFileSize } from "@/utils";

interface CompareUploaderProps {
  slots: CompareSlot[];
  isReadyToCompare: boolean;
  isAnalyzing: boolean;
  error: string | null;
  onSelectSlotFile: (slotIndex: number, file: File | null) => void;
  onSelectMultipleFiles: (files: FileList | File[]) => void;
  onClearSlot: (slotIndex: number) => void;
  onCompare: () => void;
  onResetAll: () => void;
}

export function CompareUploader({
  slots,
  isReadyToCompare,
  isAnalyzing,
  error,
  onSelectSlotFile,
  onSelectMultipleFiles,
  onClearSlot,
  onCompare,
  onResetAll,
}: CompareUploaderProps) {
  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const slotInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [draggedSlotIndex, setDraggedSlotIndex] = useState<number | null>(null);

  const filledCount = slots.filter(
    (slot) => slot.file !== null && slot.error === null
  ).length;

  const handleMultiChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onSelectMultipleFiles(event.target.files);
    }
    event.target.value = "";
  };

  const handleSlotChange =
    (slotIndex: number) => (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0] ?? null;
      onSelectSlotFile(slotIndex, file);
      event.target.value = "";
    };

  const handleSlotDrop =
    (slotIndex: number) => (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDraggedSlotIndex(null);
      if (event.dataTransfer.files.length > 1) {
        onSelectMultipleFiles(event.dataTransfer.files);
        return;
      }
      const file = event.dataTransfer.files?.[0] ?? null;
      onSelectSlotFile(slotIndex, file);
    };

  return (
    <Card className="border-zinc-200/80 shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">Compare 3 Photos</CardTitle>
          <Badge variant="outline" className="text-xs font-medium">
            {filledCount} / 3 ready
          </Badge>
        </div>
        <CardDescription>
          Upload 3 photos of the same person. We score each out of 10, rank them
          most to least likeable, and explain the order.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <input
          ref={multiInputRef}
          type="file"
          multiple
          accept={UPLOAD_RULES.acceptedInputAttribute}
          className="hidden"
          onChange={handleMultiChange}
          aria-label="Select 3 photos at once"
        />

        <div className="grid grid-cols-3 gap-2.5">
          {slots.map((slot) => {
            const isDragging = draggedSlotIndex === slot.slotIndex;

            return (
              <div key={slot.label} className="space-y-1.5">
                <input
                  ref={(el) => {
                    slotInputRefs.current[slot.slotIndex] = el;
                  }}
                  type="file"
                  accept={UPLOAD_RULES.acceptedInputAttribute}
                  className="hidden"
                  onChange={handleSlotChange(slot.slotIndex)}
                  aria-label={`Upload ${slot.label}`}
                />

                {slot.previewUrl && slot.file ? (
                  <div className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slot.previewUrl}
                      alt={slot.file.name}
                      className="h-36 w-full object-cover"
                    />
                    <Badge
                      variant="secondary"
                      className="absolute top-1.5 left-1.5 bg-background/90 px-1.5 py-0 text-[10px] font-semibold"
                    >
                      {slot.label}
                    </Badge>
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => onClearSlot(slot.slotIndex)}
                      aria-label={`Remove ${slot.label}`}
                      className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-zinc-900/75 text-white transition hover:bg-zinc-900 disabled:opacity-50"
                    >
                      <X className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => slotInputRefs.current[slot.slotIndex]?.click()}
                      className="w-full border-t border-zinc-200 bg-white/95 px-2 py-1 text-left text-[11px] text-zinc-700 hover:bg-zinc-50"
                    >
                      <span className="block truncate font-medium">
                        {slot.file.name}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {formatFileSize(slot.file.size)}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => slotInputRefs.current[slot.slotIndex]?.click()}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        slotInputRefs.current[slot.slotIndex]?.click();
                      }
                    }}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDraggedSlotIndex(slot.slotIndex);
                    }}
                    onDragLeave={() => setDraggedSlotIndex(null)}
                    onDrop={handleSlotDrop(slot.slotIndex)}
                    className={cn(
                      "flex h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-2 text-center transition-colors",
                      isDragging
                        ? "border-rose-500 bg-rose-50/70"
                        : slot.error
                          ? "border-rose-300 bg-rose-50/40"
                          : "border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30"
                    )}
                  >
                    <Upload className="mb-1.5 size-5 text-rose-500" />
                    <p className="text-xs font-semibold text-foreground">
                      {slot.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Drop or click
                    </p>
                  </div>
                )}

                {slot.error && (
                  <p className="text-[11px] leading-snug font-medium text-rose-700">
                    {slot.error}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground">
          JPEG, PNG, or WebP up to {UPLOAD_RULES.maxFileSizeLabel} per photo. All
          3 slots must hold valid images before ranking begins.
        </p>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Comparison failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Button
            type="button"
            onClick={onCompare}
            disabled={!isReadyToCompare || isAnalyzing}
            className="flex-1 bg-rose-600 text-white hover:bg-rose-700"
            size="lg"
          >
            <Sparkles className="size-4" />
            {isAnalyzing ? "Ranking 3 Photos..." : "Compare & Rank 3 Photos"}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isAnalyzing}
            onClick={() => multiInputRef.current?.click()}
          >
            <Images className="size-4" />
            Pick 3
          </Button>

          {slots.some((slot) => slot.file !== null || slot.error !== null) && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              disabled={isAnalyzing}
              onClick={onResetAll}
            >
              <RotateCcw className="size-4" />
              Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
