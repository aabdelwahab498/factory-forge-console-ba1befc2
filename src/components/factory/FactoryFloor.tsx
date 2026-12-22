import { useState } from "react";
import {
  Braces,
  CheckCheck,
  Cpu,
  GitBranch,
  Layers3,
  Pause,
  Play,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const STATIONS = [
  { name: "Plan", icon: GitBranch, subtitle: "Turns intent into a scoped build plan" },
  { name: "Architect", icon: Layers3, subtitle: "Designs services, data and interfaces" },
  { name: "Code", icon: Braces, subtitle: "Writes the application source" },
  { name: "Test", icon: Cpu, subtitle: "Runs automated behavior checks" },
  { name: "Validate", icon: CheckCheck, subtitle: "Confirms the build meets the request" },
  { name: "Harden", icon: ShieldCheck, subtitle: "Scans and secures the delivery" },
  { name: "Deploy", icon: Rocket, subtitle: "Packages the release for delivery" },
];

/**
 * A conceptual production map of the seven stations. It is presentation only
 * and never stands in for live execution telemetry.
 */
export function FactoryFloor({
  compact = false,
  busy = false,
}: {
  compact?: boolean;
  busy?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <section
      className={cn(
        "factory-floor rounded-2xl border border-primary/25",
        compact ? "p-4 sm:p-6" : "p-5 sm:p-7",
      )}
      data-paused={paused}
      aria-label="Factory production map"
    >
      <div
        className="blueprint pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
      />
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="mono-label flex flex-wrap items-center gap-2 text-primary">
            The living factory floor
          </p>
          <h2
            className={cn(
              "mt-2 font-display font-medium tracking-tight",
              compact ? "text-xl" : "text-2xl sm:text-3xl",
            )}
          >
            {busy ? "Your intent is in production." : "One intent. An entire production line."}
          </h2>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-muted-foreground">
            {busy
              ? "The Factory is processing your request. Stage results appear as each station reports."
              : "From the first idea to the final delivery. Every decision belongs to the Factory."}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={paused ? "Play pipeline animation" : "Pause pipeline animation"}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
        </Button>
      </div>
      <ol className="relative mt-7 grid grid-cols-2 gap-3 md:grid-cols-7 md:gap-6">
        {STATIONS.map(({ name, icon: Icon, subtitle }, index) => {
          return (
            <li
              key={name}
              data-state="idle"
              className="station min-w-0 rounded-xl p-3 text-center transition-shadow sm:p-4"
            >
              <div className="mb-3 flex items-center justify-between font-mono text-[9px] text-muted-foreground">
                <span>0{index + 1}</span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-primary/70" />
                  <span className="sr-only">Station in the production line</span>
                </span>
              </div>
              <span className="factory-orb mx-auto grid size-11 place-items-center rounded-xl text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-medium">{name}</h3>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{subtitle}</p>
              {index < STATIONS.length - 1 && <span className="station-link" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-primary/15 pt-3 font-mono text-[10px] text-muted-foreground">
        <span>INTENT → SOFTWARE</span>
        <span>Seven stations · conceptual production map</span>
      </div>
    </section>
  );
}
