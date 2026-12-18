"use client";

import { Camera, Images } from "lucide-react";
import { CompareWorkspace } from "@/components/CompareWorkspace";
import { SinglePhotoWorkspace } from "@/components/SinglePhotoWorkspace";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function AnalyzerTabs() {
  return (
    <Tabs defaultValue="single" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList className="h-10 bg-zinc-200/70 p-1">
          <TabsTrigger value="single" className="gap-2 px-4 text-sm">
            <Camera className="size-4" />
            Single photo
          </TabsTrigger>
          <TabsTrigger value="compare" className="gap-2 px-4 text-sm">
            <Images className="size-4" />
            Compare 3 photos
          </TabsTrigger>
        </TabsList>

        <p className="text-xs text-muted-foreground">
          Scored by transparent rubric weights &middot; Never judged on looks or skin tone
        </p>
      </div>

      <TabsContent value="single" keepMounted>
        <SinglePhotoWorkspace />
      </TabsContent>

      <TabsContent value="compare" keepMounted>
        <CompareWorkspace />
      </TabsContent>
    </Tabs>
  );
}
