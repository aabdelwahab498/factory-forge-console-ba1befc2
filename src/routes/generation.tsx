import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/factory/PageHeader";
import { DemoNotice } from "@/components/factory/DataModeBadge";
import { ErrorState } from "@/components/factory/States";
import { StatusBadge } from "@/components/factory/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCapabilityCatalog,
  useClassifyRequirement,
  useStartGeneration,
} from "@/hooks/use-factory";
import { generationRequestSchema } from "@/api/generation";
import { cn } from "@/lib/utils";
import type {
  FactoryCapabilityCatalog,
  FactoryClassification,
  FactoryProjectType,
} from "@/types/factory";

export const Route = createFileRoute("/generation")({
  head: () => ({
    meta: [
      { title: "Generation · Factory Console" },
      {
        name: "description",
        content:
          "Describe a requirement, let the Factory classify the project type and select the technology stack it will generate.",
      },
      { property: "og:title", content: "Generation · Factory Console" },
      {
        property: "og:description",
        content:
          "Guided generation workflow: requirement, project classification, technology selection and Factory plan.",
      },
    ],
  }),
  component: GenerationPage,
});

const EXAMPLES: { label: string; text: string }[] = [
  {
    label: "SaaS Dashboard",
    text: "I want a SaaS admin dashboard where teams can manage subscriptions, invite members and view usage analytics.",
  },
  {
    label: "Mobile Expense App",
    text: "I want a mobile application for managing personal expenses with budgets, categories and monthly reports.",
  },
  {
    label: "REST API",
    text: "I need a REST API for a logistics management system covering shipments, drivers, routes and delivery tracking.",
  },
  {
    label: "AI Story Generator",
    text: "I want an AI service that generates Arabic children's stories from a short prompt and returns them as structured text.",
  },
  {
    label: "Corporate Website",
    text: "I want a corporate website with a landing page, services pages, a blog and a contact form for a consulting firm.",
  },
];

const AUTO = "__auto__";

function GenerationPage() {
  const navigate = useNavigate();
  const catalogQuery = useCapabilityCatalog();
  const classify = useClassifyRequirement();
  const mutation = useStartGeneration();

  const [requirement, setRequirement] = useState("");
  const [projectTypeId, setProjectTypeId] = useState<string>(AUTO);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [qualityLevel, setQualityLevel] = useState("Production");
  const [classification, setClassification] = useState<FactoryClassification | null>(null);
  const [customizing, setCustomizing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const catalog = catalogQuery.data;

  const effectiveTypeId =
    projectTypeId === AUTO ? (classification?.projectTypeId ?? null) : projectTypeId;

  const projectType: FactoryProjectType | null = useMemo(
    () => catalog?.projectTypes.find((p) => p.id === effectiveTypeId) ?? null,
    [catalog, effectiveTypeId],
  );

  const techName = (id: string | undefined) =>
    (catalog && id && catalog.technologies.find((t) => t.id === id)?.name) || null;

  const selectType = (id: string) => {
    setProjectTypeId(id);
    setErrors({});
    if (id === AUTO) {
      setCustomizing(false);
      return;
    }
    setCustomizing(true);
    const type = catalog?.projectTypes.find((p) => p.id === id);
    const next: Record<string, string> = {};
    for (const slot of type?.slots ?? []) {
      const first = slot.optionIds[0];
      if (first) next[slot.id] = first;
    }
    setSelections(next);
    setClassification(null);
  };

  const runClassification = (text: string) => {
    if (text.trim().length < 20) return;
    classify.mutate(text, {
      onSuccess: (result) => {
        setClassification(result);
        setSelections(result.recommended);
        setCustomizing(false);
      },
    });
  };

  const applyExample = (text: string) => {
    setRequirement(text);
    setErrors({});
    if (projectTypeId === AUTO) runClassification(text);
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (requirement.trim().length < 20)
      next["requirement"] = "Describe the requirement in at least 20 characters.";
    if (projectTypeId === AUTO && !classification)
      next["projectType"] = "Run Factory detection or select a project type before continuing.";
    for (const slot of projectType?.slots ?? []) {
      const value = selections[slot.id];
      if (slot.required && !value) {
        next[slot.id] = `Select a ${slot.label.toLowerCase()} before continuing.`;
      } else if (value && !slot.optionIds.includes(value)) {
        next[slot.id] = `${slot.label} is not compatible with ${projectType?.name}.`;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const cleaned: Record<string, string> = {};
    for (const slot of projectType?.slots ?? []) {
      const value = selections[slot.id];
      if (value) cleaned[slot.id] = value;
    }
    const parsed = generationRequestSchema.safeParse({
      requirement,
      ...(effectiveTypeId ? { projectType: effectiveTypeId } : {}),
      selections: cleaned,
      qualityLevel,
    });
    if (!parsed.success) {
      setErrors({ requirement: parsed.error.issues[0]?.message ?? "Invalid generation request." });
      return;
    }
    mutation.mutate(parsed.data, {
      onSuccess: (result) => {
        toast.success("Generation accepted by the Factory");
        void navigate({
          to: "/executions/$executionId",
          params: { executionId: result.executionId },
        });
      },
      onError: () => toast.error("The Factory did not accept the generation request"),
    });
  };

  return (
    <>
      <PageHeader
        title="What do you want to build?"
        description="Describe the outcome. The Factory classifies the project, selects the stack and resolves the execution graph."
      />
      <DemoNotice context="project types, technologies and classification" />

      {/* 1 — REQUIREMENT */}
      <section className="panel p-4">
        <Label htmlFor="requirement" className="mono-label">
          Requirement
        </Label>
        <Textarea
          id="requirement"
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          onBlur={(e) => {
            if (projectTypeId === AUTO) runClassification(e.target.value);
          }}
          placeholder="Describe your product, feature, or software requirement..."
          className="mt-2 min-h-44 resize-y bg-background font-mono text-sm leading-relaxed"
          aria-describedby="requirement-help"
        />
        <p id="requirement-help" className="mt-2 text-xs text-muted-foreground">
          Describe what you want to build. The Factory will determine the appropriate project type,
          technology, agents, architecture and execution workflow.
        </p>
        {errors["requirement"] && (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {errors["requirement"]}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mono-label">Try an example</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => applyExample(ex.text)}
              className="rounded-md border border-border bg-surface px-2 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </section>

      {/* 2 — PROJECT TYPE */}
      <section className="flex flex-col gap-3" aria-labelledby="project-type">
        <h2 id="project-type" className="mono-label">
          Project type
        </h2>
        {catalogQuery.isPending ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-lg" />
            ))}
          </div>
        ) : catalogQuery.isError ? (
          <ErrorState error={catalogQuery.error} title="Factory capabilities unavailable" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <TypeCard
              selected={projectTypeId === AUTO}
              onSelect={() => selectType(AUTO)}
              name="Auto-detect"
              description="The Factory classifies the requirement and proposes a stack."
              icon={<Sparkles className="size-3.5" aria-hidden="true" />}
            />
            {catalog?.projectTypes.map((t) => (
              <TypeCard
                key={t.id}
                selected={projectTypeId === t.id}
                onSelect={() => selectType(t.id)}
                name={t.name}
                description={t.description}
                examples={t.examples}
                factories={t.factories}
              />
            ))}
          </div>
        )}
        {errors["projectType"] && (
          <p role="alert" className="text-xs text-destructive">
            {errors["projectType"]}
          </p>
        )}
      </section>

      {/* 3 — FACTORY RECOMMENDATION */}
      {projectTypeId === AUTO && (
        <section className="panel p-4" aria-labelledby="recommendation">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="recommendation" className="mono-label">
              Factory recommendation
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => runClassification(requirement)}
              disabled={classify.isPending || requirement.trim().length < 20}
            >
              <Wand2 className="size-3.5" aria-hidden="true" />
              {classify.isPending ? "Classifying…" : "Detect project"}
            </Button>
          </div>

          {classify.isError ? (
            <div className="mt-3">
              <ErrorState error={classify.error} title="Classification unavailable" />
            </div>
          ) : classification && projectType ? (
            <div className="mt-3 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="active" label={projectType.name} dot={false} />
                {classification.confidence != null && (
                  <StatusBadge
                    tone="info"
                    label={`confidence ${Math.round(classification.confidence * 100)}%`}
                    dot={false}
                  />
                )}
              </div>
              <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {projectType.slots.map((slot) => (
                  <div key={slot.id} className="rounded-md border border-border bg-surface p-2.5">
                    <dt className="mono-label">{slot.label}</dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {techName(selections[slot.id]) ?? "—"}
                    </dd>
                  </div>
                ))}
              </dl>
              <FactoryList factories={classification.factories} />
              {!customizing && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setCustomizing(false)}>
                    <Check className="size-3.5" aria-hidden="true" />
                    Accept recommendation
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setCustomizing(true)}>
                    Customize
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">
              Describe the requirement above, then let the Factory classify it. The Console never
              guesses a project type on its own.
            </p>
          )}
        </section>
      )}

      {/* 4 — CONFIGURATION */}
      {projectType && customizing && (
        <section className="panel flex flex-col gap-3 p-4" aria-labelledby="configuration">
          <h2 id="configuration" className="mono-label">
            {projectType.name} configuration
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {projectType.slots.map((slot) => (
              <div key={slot.id} className="flex flex-col gap-1.5">
                <Label htmlFor={`slot-${slot.id}`} className="text-xs text-muted-foreground">
                  {slot.label}
                  {slot.required && <span className="text-destructive"> *</span>}
                </Label>
                <Select
                  value={selections[slot.id] ?? ""}
                  onValueChange={(v) => setSelections((s) => ({ ...s, [slot.id]: v }))}
                >
                  <SelectTrigger id={`slot-${slot.id}`}>
                    <SelectValue placeholder="Select…" />
                  </SelectTrigger>
                  <SelectContent>
                    {slot.optionIds.map((id) => {
                      const t = catalog?.technologies.find((x) => x.id === id);
                      return (
                        <SelectItem key={id} value={id}>
                          {t?.name ?? id}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {errors[slot.id] && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors[slot.id]}
                  </p>
                )}
              </div>
            ))}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quality" className="text-xs text-muted-foreground">
                Quality Level
              </Label>
              <Select value={qualityLevel} onValueChange={setQualityLevel}>
                <SelectTrigger id="quality">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(catalog?.qualityLevels ?? ["Production"]).map((q) => (
                    <SelectItem key={q} value={q}>
                      {q}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>
      )}

      {/* 5 — FULL-STACK ARCHITECTURE PREVIEW */}
      {projectType?.id === "full_stack" && (
        <section className="panel p-4" aria-labelledby="architecture">
          <h2 id="architecture" className="mono-label">
            Architecture preview
          </h2>
          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            <ArchNode title="Frontend" value={techName(selections["frontend"]) ?? "—"} />
            <ArchNode title="API Contract" value={techName(selections["apiContract"]) ?? "—"} />
            <ArchNode title="Backend" value={techName(selections["backend"]) ?? "—"} />
            <ArchNode title="Database" value={techName(selections["database"]) ?? "—"} />
            <ArchNode title="AI" value={techName(selections["ai"]) ?? "None"} />
            <ArchNode title="Quality" value={qualityLevel} />
          </div>
        </section>
      )}

      {/* 6 — GENERATION PLAN */}
      <section className="panel p-4" aria-labelledby="plan">
        <h2 id="plan" className="mono-label">
          Generation plan
        </h2>
        {projectType ? (
          <>
            <dl className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              <PlanItem label="Type" value={projectType.name} />
              {projectType.slots.map((slot) => (
                <PlanItem
                  key={slot.id}
                  label={slot.label}
                  value={techName(selections[slot.id]) ?? "—"}
                />
              ))}
              <PlanItem label="Quality" value={qualityLevel} />
            </dl>
            <div className="mt-3">
              <FactoryList factories={classification?.factories ?? projectType.factories} />
            </div>
          </>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            The plan appears once a project type is detected or selected.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <Button onClick={submit} disabled={mutation.isPending}>
            <Sparkles className="size-4" aria-hidden="true" />
            {mutation.isPending ? "Submitting to Factory…" : "Generate Project"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Generation runs entirely in the Factory. The Console only submits intent and follows the
            execution.
          </p>
        </div>
      </section>

      {mutation.isError && <ErrorState error={mutation.error} title="Generation not started" />}
    </>
  );
}

function TypeCard({
  selected,
  onSelect,
  name,
  description,
  examples,
  factories,
  icon,
}: {
  selected: boolean;
  onSelect: () => void;
  name: string;
  description: string;
  examples?: string[];
  factories?: string[];
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "panel flex flex-col gap-1.5 p-3 text-left transition-colors",
        selected ? "border-primary/50 bg-primary/5" : "hover:border-border-strong",
      )}
    >
      <span className="flex items-center gap-1.5 text-sm font-semibold">
        {icon}
        {name}
      </span>
      <span className="text-xs text-muted-foreground">{description}</span>
      {examples && (
        <span className="mono-label truncate">{examples.slice(0, 3).join(" · ")}</span>
      )}
      {factories && (
        <span className="text-[11px] text-muted-foreground">
          {factories.length === 1 ? factories[0] : `${factories.length} factories`}
        </span>
      )}
    </button>
  );
}

function FactoryList({ factories }: { factories: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mono-label">Factories</span>
      {factories.map((f) => (
        <StatusBadge key={f} tone="neutral" label={f} dot={false} />
      ))}
    </div>
  );
}

function PlanItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-surface p-2.5">
      <dt className="mono-label">{label}</dt>
      <dd className="mt-1 truncate text-sm text-foreground">{value}</dd>
    </div>
  );
}

function ArchNode({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-surface p-3">
      <div className="mono-label">{title}</div>
      <div className="mt-1 font-mono text-sm text-foreground">{value}</div>
    </div>
  );
}
