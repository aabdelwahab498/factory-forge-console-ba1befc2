import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { ErrorState } from "@/components/factory/States";
import { StatusBadge } from "@/components/factory/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCapabilityCatalog, useStartGeneration } from "@/hooks/use-factory";
import { generationRequestSchema } from "@/api/generation";
import { cn } from "@/lib/utils";
import type { GenerationResult } from "@/types/factory";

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

const AUTO = "__auto__";

function GenerationPage() {
  const navigate = useNavigate();
  const mutation = useStartGeneration();
  const catalogQuery = useCapabilityCatalog();

  const [requirement, setRequirement] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [projectTypeId, setProjectTypeId] = useState<string>(AUTO);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [qualityLevel, setQualityLevel] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);

  const catalog = catalogQuery.data;
  const projectType = useMemo(
    () => catalog?.projectTypes.find((p) => p.id === projectTypeId) ?? null,
    [catalog, projectTypeId],
  );

  const submit = () => {
    const parsed = generationRequestSchema.safeParse({
      requirement,
      ...(advanced && projectTypeId !== AUTO ? { projectType: projectTypeId } : {}),
      selections: advanced ? selections : {},
      ...(advanced && qualityLevel ? { qualityLevel } : {}),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Describe what you want the Factory to build.");
      return;
    }
    setError(null);
    mutation.mutate(parsed.data, {
      onSuccess: (res) => {
        setResult(res);
        toast.success("The Factory accepted your request");
      },
      onError: () => toast.error("The Factory could not start this project"),
    });
  };

  const reset = () => {
    setResult(null);
    mutation.reset();
  };

  if (result) {
    return (
      <FactoryPlanView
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
      <section className="panel px-4 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
          <div>
            <p className="mono-label">Universal AI Software Factory</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              What do you want to build?
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Describe your software in plain language. The Factory understands the request, plans
              the architecture, selects the technologies and builds the project.
            </p>
          </div>

          <div>
            <Label htmlFor="requirement" className="sr-only">
              Software requirement
            </Label>
            <Textarea
              id="requirement"
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="Describe the software you want the Factory to build…"
              className="min-h-40 resize-y bg-background text-sm leading-relaxed"
            />
            {error && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mono-label">Examples</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => setRequirement(ex.text)}
                className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={submit} disabled={mutation.isPending}>
              <Sparkles className="size-4" aria-hidden="true" />
              {mutation.isPending ? "Factory is understanding your request…" : "Build project"}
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
              Advanced configuration
            </button>
          </div>

          {advanced && (
            <div className="rounded-md border border-border bg-surface p-4">
              <p className="text-xs text-muted-foreground">
                Optional. Leave everything on auto and the Factory decides the project type and
                technologies itself.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="project-type" className="text-xs text-muted-foreground">
                    Project type
                  </Label>
                  <Select
                    value={projectTypeId}
                    onValueChange={(v) => {
                      setProjectTypeId(v);
                      setSelections({});
                    }}
                  >
                    <SelectTrigger id="project-type">
                      <SelectValue placeholder="Factory decides" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={AUTO}>Factory decides</SelectItem>
                      {(catalog?.projectTypes ?? []).map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {(projectType?.slots ?? []).map((slot) => (
                  <div key={slot.id} className="flex flex-col gap-1.5">
                    <Label htmlFor={`slot-${slot.id}`} className="text-xs text-muted-foreground">
                      {slot.label}
                    </Label>
                    <Select
                      value={selections[slot.id] ?? ""}
                      onValueChange={(v) => setSelections((s) => ({ ...s, [slot.id]: v }))}
                    >
                      <SelectTrigger id={`slot-${slot.id}`}>
                        <SelectValue placeholder="Factory decides" />
                      </SelectTrigger>
                      <SelectContent>
                        {slot.optionIds.map((id) => (
                          <SelectItem key={id} value={id}>
                            {catalog?.technologies.find((t) => t.id === id)?.name ?? id}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="quality" className="text-xs text-muted-foreground">
                    Quality level
                  </Label>
                  <Select value={qualityLevel} onValueChange={setQualityLevel}>
                    <SelectTrigger id="quality">
                      <SelectValue placeholder="Factory default" />
                    </SelectTrigger>
                    <SelectContent>
                      {(catalog?.qualityLevels ?? []).map((q) => (
                        <SelectItem key={q} value={q}>
                          {q}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <BackendNotice context="the optional advanced configuration catalog" />

      {mutation.isError && (
        <div className="flex flex-col gap-3">
          <ErrorState
            error={mutation.error}
            title="Factory generation failed"
            onRetry={() => submit()}
          />
        </div>
      )}
    </>
  );
}

function FactoryPlanView({
  result,
  onRestart,
  onViewExecution,
  onOpenProject,
}: {
  result: GenerationResult;
  onRestart: () => void;
  onViewExecution: (id: string) => void;
  onOpenProject: (id: string) => void;
}) {
  const { plan } = result;
  const rows: { label: string; value: string }[] = [
    ["Project", plan.projectName],
    ["Understanding", plan.understanding],
    ["Project type", plan.projectType],
    ["Architecture", plan.architecture],
    ["Frontend", plan.frontend],
    ["Backend", plan.backend],
    ["Database", plan.database],
    ["API contract", plan.apiContract],
    ["AI", plan.ai],
    ["Status", result.status],
  ]
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([label, value]) => ({ label, value }));

  return (
    <>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label">Factory plan</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">
            {plan.projectName ?? "Your project"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Produced by the Factory from your requirement. Everything shown here was decided by the
            Factory, not by this Console.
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
                <dd className="mt-1 text-sm text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            The Factory accepted the request but returned no plan details.
          </p>
        )}

        {plan.factories.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mono-label">Factories</span>
            {plan.factories.map((f) => (
              <StatusBadge key={f} tone="neutral" label={f} dot={false} />
            ))}
          </div>
        )}

        {plan.rationale && (
          <p className="mt-3 text-sm text-muted-foreground">{plan.rationale}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {result.executionId && (
            <Button onClick={() => onViewExecution(result.executionId as string)}>
              View generation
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
    </>
  );
}
