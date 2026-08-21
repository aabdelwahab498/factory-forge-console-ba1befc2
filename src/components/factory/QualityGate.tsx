import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/format";
import { QualityBadge } from "./StatusBadge";
import type { QualityReport } from "@/types/factory";

export function QualityGate({ report }: { report: QualityReport }) {
  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="mono-label">Quality gate</h2>
        <QualityBadge status={report.overall} />
      </div>
      <ul className="divide-y divide-border">
        {report.categories.map((category) => (
          <CategoryRow key={category.id} category={category} />
        ))}
      </ul>
      <div className="flex items-center justify-between bg-surface-raised px-4 py-3">
        <span className="text-sm font-semibold">Overall</span>
        <span
          className={cn(
            "font-mono text-sm font-semibold uppercase",
            report.overall === "pass" && "text-success",
            report.overall === "fail" && "text-destructive",
            report.overall === "warning" && "text-warning",
            report.overall === "not_available" && "text-muted-foreground",
          )}
        >
          {report.overall === "not_available" ? "not available" : report.overall}
        </span>
      </div>
    </div>
  );
}

function CategoryRow({ category }: { category: QualityReport["categories"][number] }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <ChevronDown
            className={cn(
              "size-3.5 text-muted-foreground transition-transform",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
          {category.name}
        </span>
        <QualityBadge status={category.status} />
      </button>
      {open && (
        <ul className="space-y-2 border-t border-border bg-background/40 px-4 py-3">
          {category.checks.map((check) => (
            <li key={check.id} className="rounded-md border border-border bg-surface p-3">
              <div className="flex items-start justify-between gap-3">
                <span className="text-sm font-medium">{check.name}</span>
                <QualityBadge status={check.status} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{check.message}</p>
              <div className="mono-label mt-2 flex flex-wrap gap-3">
                <span>{check.timestamp ? formatTime(check.timestamp) : "no timestamp"}</span>
                {check.evidence && <span>evidence · {check.evidence}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
