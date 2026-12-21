import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ExecutionStatus, GateStatus } from "@/types/factory";

const badge = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider whitespace-nowrap",
  {
    variants: {
      tone: {
        success: "border-success/30 bg-success/10 text-success",
        danger: "border-destructive/30 bg-destructive/10 text-destructive",
        warning: "border-warning/30 bg-warning/10 text-warning",
        info: "border-info/30 bg-info/10 text-info",
        active: "border-primary/30 bg-primary/10 text-primary",
        neutral: "border-border-strong bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badge>["tone"]>;

export function StatusBadge({
  tone,
  label,
  dot = true,
  pulse = false,
  className,
}: {
  tone: BadgeTone;
  label: string;
  dot?: boolean | undefined;
  pulse?: boolean | undefined;
  className?: string | undefined;
}) {
  return (
    <span className={cn(badge({ tone }), className)}>
      {dot && (
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full bg-current", pulse && "pulse-dot")}
        />
      )}
      {label === "unknown" ? "awaiting" : label}
    </span>
  );
}

const executionTone: Record<ExecutionStatus, BadgeTone> = {
  queued: "warning",
  running: "active",
  validating: "info",
  completed: "success",
  passed: "success",
  failed: "danger",
  cancelled: "neutral",
  unknown: "neutral",
};

export function ExecutionStatusBadge({ status }: { status: ExecutionStatus }) {
  return (
    <StatusBadge
      tone={executionTone[status]}
      label={status === "unknown" ? "awaiting" : status}
      pulse={status === "running" || status === "validating"}
    />
  );
}

const gateTone: Record<GateStatus, BadgeTone> = {
  pass: "success",
  fail: "danger",
  warning: "warning",
  not_available: "neutral",
};

const gateLabel: Record<GateStatus, string> = {
  pass: "pass",
  fail: "fail",
  warning: "warning",
  not_available: "pending",
};

export function QualityBadge({ status }: { status: GateStatus }) {
  return <StatusBadge tone={gateTone[status]} label={gateLabel[status]} dot={false} />;
}
