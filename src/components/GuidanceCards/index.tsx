import { ArrowUpRight, CheckCircle2, Info, XCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface GuidanceCardsProps {
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  fairnessNote: string;
}

export function GuidanceCards({
  strengths,
  weaknesses,
  improvements,
  fairnessNote,
}: GuidanceCardsProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-emerald-200/70 bg-emerald-50/20 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-emerald-900">
              <CheckCircle2 className="size-4 text-emerald-600" />
              Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            {strengths.length > 0 ? (
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-700">
                {strengths.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                No standout strengths detected for this photo yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-200/80 bg-amber-50/20 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-amber-950">
              <XCircle className="size-4 text-amber-600" />
              Weaknesses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {weaknesses.length > 0 ? (
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-700">
                {weaknesses.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                No critical weaknesses flagged.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-rose-200/80 bg-rose-50/20 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-rose-950">
              <ArrowUpRight className="size-4 text-rose-600" />
              How To Improve
            </CardTitle>
          </CardHeader>
          <CardContent>
            {improvements.length > 0 ? (
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-700">
                {improvements.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-rose-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                This photo is already well balanced for a profile slot.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs leading-relaxed text-zinc-600">
        <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" />
        <p>
          <span className="font-semibold text-zinc-800">Fairness note: </span>
          {fairnessNote}
        </p>
      </div>
    </div>
  );
}
