import { Camera, Scale, ShieldCheck, SlidersHorizontal } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EMPTY_STATE_PILLARS } from "@/constants";

const ICONS = [SlidersHorizontal, Scale, ShieldCheck] as const;

export function EmptyStatePanel() {
  return (
    <Card className="border-zinc-200/80 shadow-xs">
      <CardHeader>
        <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <Camera className="size-5" />
        </div>
        <CardTitle className="text-xl">Ready for an Honest Photo Check</CardTitle>
        <CardDescription>
          Upload a candidate photo on the left to see your 1&ndash;10 score, a
          clear use verdict, a 9-factor breakdown, and concrete steps to turn a
          5/10 photo into an 8/10.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-3">
        {EMPTY_STATE_PILLARS.map((pillar, index) => {
          const Icon = ICONS[index] ?? ShieldCheck;
          return (
            <div
              key={pillar.title}
              className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4"
            >
              <Icon className="mb-2 size-4 text-rose-600" />
              <p className="text-sm font-semibold text-foreground">
                {pillar.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
