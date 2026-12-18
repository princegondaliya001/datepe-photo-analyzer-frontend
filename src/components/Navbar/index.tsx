import { ShieldCheck } from "lucide-react";
import { DatePeLogoIcon } from "@/assets";
import { Badge } from "@/components/ui/badge";
import { APP_CONFIG } from "@/constants";

export function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl text-rose-600">
            <DatePeLogoIcon className="size-9" />
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-foreground">
              {APP_CONFIG.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {APP_CONFIG.tagline}
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className="gap-1.5 border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700"
        >
          <ShieldCheck className="size-3.5 text-emerald-600" />
          Zero Photo Storage · No Face ID
        </Badge>
      </div>
    </header>
  );
}
