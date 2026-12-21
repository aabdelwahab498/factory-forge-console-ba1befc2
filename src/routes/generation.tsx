import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, FileCode2, RotateCcw, Sparkles, Square } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/factory/States";
import { StatusBadge } from "@/components/factory/StatusBadge";
import { FactoryFloor, STATIONS } from "@/components/factory/FactoryFloor";
import { DemoTag, isDemoFallback } from "@/components/factory/demo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStartGeneration } from "@/hooks/use-factory";
import { deriveProjectName, generationRequestSchema } from "@/api/generation";
import { cn } from "@/lib/utils";
import type { ProjectDeliveryResult } from "@/types/factory";

export const Route = createFileRoute("/generation")({
  head: () => ({
    meta: [
      { title: "Generate · Universal AI Software Factory" },
      {
        name: "description",
        content:
          "Describe the software you want and the Universal AI Software Factory understands it, plans it, selects the technologies and builds it.",
      },
      { property: "og:title", content: "Generate · Universal AI Software Factory" },
      {
        property: "og:description",
        content: "One natural-language requirement in, a validated generated project out.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GenerationPage,
});

const EXAMPLES: { label: string; text: string }[] = [
  {
    label: "SaaS Platform",
    text: "Build a SaaS platform for managing logistics companies with tenants, fleets, shipments, billing and an operations dashboard.",
  },
  {
    label: "E-Commerce",
    text: "Build a complete e-commerce platform for a small business with customer accounts, products, shopping cart, orders and an admin dashboard.",
  },
  {
    label: "Mobile App",
    text: "Create a mobile expense management application with budgets, receipt capture, categories and monthly reports.",
  },
  {
    label: "REST API",
    text: "Create a REST API for a logistics management system covering shipments, drivers, routes and delivery tracking.",
  },
  {
    label: "AI Application",
    text: "Build an AI service that generates Arabic children's stories from a short prompt and returns them as structured text.",
  },
];

function GenerationPage() {
  const navigate = useNavigate();
  const mutation = useStartGeneration();

  const [prompt, setPrompt] = useState("");
  const [projectName, setProjectName] = useState("");
  const [outputDir, setOutputDir] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProjectDeliveryResult | null>(null);
  // Demo simulation only: station index, STATIONS.length when finished, null when off.
  const [demoStage, setDemoStage] = useState<number | null>(null);
  const [demoRunning, setDemoRunning] = useState(false);
  const demoDone = demoStage != null && demoStage >= STATIONS.length;

  useEffect(() => {
    if (!demoRunning || demoStage == null || demoStage >= STATIONS.length) return;
    const timer = window.setTimeout(() => setDemoStage(demoStage + 1), 1400);
    return () => window.clearTimeout(timer);
  }, [demoRunning, demoStage]);

  const startDemo = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setDemoStage(reduced ? STATIONS.length : 0);
    setDemoRunning(!reduced);
    document
      .getElementById("production-line")
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const submit = () => {
    const parsed = generationRequestSchema.safeParse({
      prompt,
      ...(projectName.trim() ? { projectName: projectName.trim() } : {}),
      ...(advanced && outputDir.trim() ? { outputDir: outputDir.trim() } : {}),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Describe what you want the Factory to build.");
      return;
    }
    setError(null);
    setDemoStage(null);
    mutation.mutate(parsed.data, {
      onSuccess: (res) => {
        setResult(res);
        toast.success("The Factory accepted your request");
      },
      onError: (cause) => {
        if (isDemoFallback({ isError: true, error: cause })) startDemo();
        else toast.error("The Factory rejected this generation request");
      },
    });
  };

  const reset = () => {
    setResult(null);
    mutation.reset();
  };

  if (result) {
    return (
      <DeliveryResultView
        result={result}
        onRestart={reset}
        onViewExecution={(id) =>
          void navigate({ to: "/executions/$executionId", params: { executionId: id } })
        }
        onOpenProject={(id) =>
          void navigate({ to: "/projects/$projectId", params: { projectId: id } })
        }
      />
    );
  }

  return (
    <>
      <section className="generation-stage factory-floor relative rounded-2xl border border-primary/30 px-5 py-8 sm:px-10 sm:py-14">
        <div
          className="blueprint pointer-events-none absolute inset-0 opacity-50"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-6">
          <div>
            <p className="mono-label flex items-center gap-2 text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Universal AI Software Factory · Production intake
            </p>
            <h1 className="mt-4 max-w-xl font-display text-4xl font-medium leading-[1.12] tracking-tight sm:text-5xl">
              What do you want to build?
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Describe your software in plain language. Factory capabilities are determined by the
              backend from the project prompt — it classifies the project, selects the stack,
              chooses the factories and runs the pipeline.
            </p>
          </div>

          <div>
            <Label htmlFor="requirement" className="sr-only">
              Software requirement
            </Label>
            <Textarea
              id="requirement"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the software you want the Factory to build…"
              className="min-h-48 resize-y rounded-xl border-primary/30 bg-background/85 p-5 text-base leading-relaxed focus-visible:border-primary"
            />
            {error && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {error}
              </p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-name" className="text-xs text-muted-foreground">
                Project name (optional)
              </Label>
              <Input
                id="project-name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder={prompt.trim() ? deriveProjectName(prompt) : "factory-project"}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mono-label">Examples</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => setPrompt(ex.text)}
                className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              className="h-12 rounded-xl"
              onClick={submit}
              disabled={mutation.isPending || (demoRunning && !demoDone)}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              {mutation.isPending ? "Factory is building your project…" : "Start Production"}
            </Button>
            <button
              type="button"
              onClick={() => setAdvanced((v) => !v)}
              aria-expanded={advanced}
              className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronDown
                className={cn("size-3.5 transition-transform", advanced && "rotate-180")}
                aria-hidden="true"
              />
              Advanced
            </button>
          </div>

          {advanced && (
            <div className="rounded-md border border-border bg-surface p-4">
              <p className="text-xs text-muted-foreground">
                The backend contract accepts only a prompt, a project name and an optional output
                directory. Project type, technology and architecture are decided by the Factory from
                the prompt itself.
              </p>
              <div className="mt-3 flex flex-col gap-1.5">
                <Label htmlFor="output-dir" className="text-xs text-muted-foreground">
                  Output directory (optional)
                </Label>
                <Input
                  id="output-dir"
                  value={outputDir}
                  onChange={(e) => setOutputDir(e.target.value)}
                  placeholder="Backend default"
                  className="font-mono text-xs"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <div id="production-line" className="scroll-mt-24">
        <FactoryFloor compact busy={mutation.isPending} activeIndex={demoStage} />
      </div>

      {demoStage != null && (
        <section className="panel p-5 sm:p-6" aria-label="Demo production run">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h2 className="flex flex-wrap items-center gap-2 text-base font-medium">
                Production run
                <DemoTag label="Demo simulation" />
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground" aria-live="polite">
                {demoDone
                  ? "Simulation finished. No software was generated — a live Factory runs these stations for real."
                  : demoRunning
                    ? `Station ${demoStage + 1} of ${STATIONS.length} · ${STATIONS[demoStage]?.name ?? ""}`
                    : `Stopped at station ${demoStage + 1} of ${STATIONS.length}.`}
              </p>
            </div>
            {demoDone || !demoRunning ? (
              <Button variant="outline" size="sm" onClick={startDemo}>
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Replay
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setDemoRunning(false)}>
                <Square className="size-3.5" aria-hidden="true" />
                Stop
              </Button>
            )}
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div
              className="telemetry-fill"
              style={{
                width: `${(Math.min(demoStage, STATIONS.length) / STATIONS.length) * 100}%`,
              }}
            />
          </div>
        </section>
      )}

      {mutation.isError && demoStage == null && (
        <ErrorState
          error={mutation.error}
          title="Factory rejected this generation request"
          onRetry={() => submit()}
        />
      )}
    </>
  );
}

function DeliveryResultView({
  result,
  onRestart,
  onViewExecution,
  onOpenProject,
}: {
  result: ProjectDeliveryResult;
  onRestart: () => void;
  onViewExecution: (id: string) => void;
  onOpenProject: (id: string) => void;
}) {
  const rows: { label: string; value: string }[] = (
    [
      ["Project name", result.projectName],
      ["Project ID", result.projectId],
      ["Request ID", result.requestId],
      ["Status", result.status],
      ["Output directory", result.outputDirectory],
      ["Packaging", result.packagingStatus],
      ["Files written", result.writtenFiles.length ? String(result.writtenFiles.length) : null],
    ] as [string, string | null][]
  )
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([label, value]) => ({ label, value }));

  return (
    <>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label">Factory delivery result</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">
            {result.projectName ?? "Generated project"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Returned by the Factory backend. Everything shown here came from the real generation
            response.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onRestart}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          New request
        </Button>
      </header>

      <section className="panel p-4">
        {rows.length > 0 ? (
          <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => (
              <div key={row.label} className="rounded-md border border-border bg-surface p-2.5">
                <dt className="mono-label">{row.label}</dt>
                <dd className="mt-1 break-all text-sm text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            The Factory accepted the request but returned no delivery details.
          </p>
        )}

        {result.errors.length > 0 && (
          <ul className="mt-3 space-y-1">
            {result.errors.map((e) => (
              <li key={e} className="text-sm text-destructive">
                {e}
              </li>
            ))}
          </ul>
        )}

        {result.artifacts.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mono-label">Artifacts</span>
            {result.artifacts.slice(0, 12).map((a) => (
              <StatusBadge key={a} tone="neutral" label={a} dot={false} />
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {result.executionId && (
            <Button onClick={() => onViewExecution(result.executionId as string)}>
              View execution
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          )}
          {result.projectId && (
            <Button variant="outline" onClick={() => onOpenProject(result.projectId as string)}>
              Open project
            </Button>
          )}
        </div>
      </section>

      {result.writtenFiles.length > 0 && (
        <section className="panel p-4">
          <h2 className="mono-label flex items-center gap-1.5">
            <FileCode2 className="size-3.5" aria-hidden="true" />
            Written files
          </h2>
          <ul className="mt-3 max-h-96 space-y-1 overflow-y-auto font-mono text-xs text-muted-foreground">
            {result.writtenFiles.map((f) => (
              <li key={f} className="break-all">
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
