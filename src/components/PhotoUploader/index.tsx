"use client";

import { type ChangeEvent, type DragEvent, useRef, useState } from "react";
import { AlertCircle, RotateCcw, Sparkles, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { UploadFrameIcon } from "@/assets";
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
import { formatFileSize } from "@/utils";

interface PhotoUploaderProps {
  selectedFile: File | null;
  previewUrl: string | null;
  previewDimensions: { width: number; height: number } | null;
  isAnalyzing: boolean;
  error: string | null;
  onSelectFile: (file: File | null) => void;
  onAnalyze: () => void;
  onReset: () => void;
}

export function PhotoUploader({
  selectedFile,
  previewUrl,
  previewDimensions,
  isAnalyzing,
  error,
  onSelectFile,
  onAnalyze,
  onReset,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    onSelectFile(file);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    onSelectFile(file);
  };

  return (
    <Card className="border-zinc-200/80 shadow-xs">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Upload Profile Photo</CardTitle>
        <CardDescription>
          Drag and drop one dating-profile candidate photo, or browse from your
          device.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <input
          ref={inputRef}
          type="file"
          accept={UPLOAD_RULES.acceptedInputAttribute}
          className="hidden"
          onChange={handleFileChange}
          aria-label="Upload profile photo"
        />

        {!previewUrl ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors",
              isDragging
                ? "border-rose-500 bg-rose-50/70"
                : "border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30"
            )}
          >
            <UploadFrameIcon className="mb-3 size-12 text-rose-500" />
            <p className="text-sm font-medium text-foreground">
              Drop your photo here, or{" "}
              <span className="text-rose-600 underline underline-offset-2">
                choose a file
              </span>
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              JPEG, PNG, or WebP up to {UPLOAD_RULES.maxFileSizeLabel}. EXIF
              metadata is stripped before inspection.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={selectedFile?.name ?? "Uploaded profile photo preview"}
                className="max-h-96 w-full object-contain bg-zinc-950/5"
              />
              {previewDimensions && (
                <Badge
                  variant="secondary"
                  className="absolute right-2.5 bottom-2.5 bg-background/90 text-xs font-medium backdrop-blur"
                >
                  {previewDimensions.width} &times; {previewDimensions.height} px
                </Badge>
              )}
            </div>

            {selectedFile && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-muted-foreground">
                <span className="truncate font-medium text-foreground">
                  {selectedFile.name}
                </span>
                <span>{formatFileSize(selectedFile.size)}</span>
              </div>
            )}
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Unable to analyze photo</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Button
            type="button"
            onClick={onAnalyze}
            disabled={!selectedFile || isAnalyzing}
            className="flex-1 bg-rose-600 text-white hover:bg-rose-700"
            size="lg"
          >
            <Sparkles className="size-4" />
            {isAnalyzing ? "Analyzing Photo..." : "Analyze Photo"}
          </Button>

          {selectedFile && (
            <>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isAnalyzing}
                onClick={() => inputRef.current?.click()}
              >
                <Upload className="size-4" />
                Replace
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="lg"
                disabled={isAnalyzing}
                onClick={onReset}
              >
                <RotateCcw className="size-4" />
                Clear
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
