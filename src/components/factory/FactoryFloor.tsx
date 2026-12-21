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

const STATIONS = [
  { name: "Plan", icon: GitBranch, subtitle: "Understand intent" },
  { name: "Architect", icon: Layers3, subtitle: "Shape the system" },
  { name: "Code", icon: Braces, subtitle: "Create the software" },
  { name: "Test", icon: Cpu, subtitle: "Prove the behavior" },
  { name: "Validate", icon: CheckCheck, subtitle: "Check the contract" },
  { name: "Harden", icon: ShieldCheck, subtitle: "Secure the delivery" },
  { name: "Deploy", icon: Rocket, subtitle: "Ready for release" },
];

/** A conceptual production map, never simulated execution telemetry. */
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
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mono-label text-primary">The living factory floor</p>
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
              ? "The Factory is processing your request. Stage results appear when reported by the backend."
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
        {STATIONS.map(({ name, icon: Icon, subtitle }, index) => (
          <li key={name} className="station rounded-xl p-3 text-center sm:p-4">
            <div className="mb-3 flex items-center justify-between font-mono text-[9px] text-muted-foreground">
              <span>STATION</span>
              <span>0{index + 1}</span>
            </div>
            <span className="factory-orb mx-auto grid size-11 place-items-center rounded-xl text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-sm font-medium">{name}</h3>
            {!compact && (
              <p className="mt-1 min-h-8 text-[10px] leading-4 text-muted-foreground">{subtitle}</p>
            )}
            <span className="mt-3 inline-block rounded-full border border-border px-2 py-1 font-mono text-[9px] text-muted-foreground">
              Backend-owned
            </span>
            {index < STATIONS.length - 1 && <span className="station-link" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-primary/15 pt-3 font-mono text-[10px] text-muted-foreground">
        <span>INTENT → SOFTWARE</span>
        <span>Conceptual workflow · live station counts not reported</span>
      </div>
    </section>
  );
}
