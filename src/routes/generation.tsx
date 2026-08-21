import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/factory/PageHeader";
import { DemoNotice } from "@/components/factory/DataModeBadge";
import { ExecutionPipeline } from "@/components/factory/ExecutionPipeline";
import { ErrorState } from "@/components/factory/States";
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
import { useStartGeneration } from "@/hooks/use-factory";
import { generationRequestSchema } from "@/api/generation";
import type { PipelineStep } from "@/types/factory";

export const Route = createFileRoute("/generation")({
  head: () => ({
    meta: [
      { title: "Generation · Factory Console" },
      {
        name: "description",
        content:
          "Describe a requirement and let the Universal AI Software Factory plan, build, test and validate it.",
      },
      { property: "og:title", content: "Generation · Factory Console" },
      {
        property: "og:description",
        content: "Start a Factory generation from a plain-language product requirement.",
      },
    ],
  }),
  component: GenerationPage,
});

const OPTIONS = {
  technology: ["Auto", "FastAPI", "NestJS", "Go", "Rust", "React"],
  architecture: ["Auto", "Layered service", "Hexagonal", "Event driven", "Modular monolith"],
  database: ["Auto", "PostgreSQL", "MySQL", "SQLite", "MongoDB", "None"],
  provider: ["Auto", "Primary provider", "Secondary provider"],
  qualityLevel: ["Production", "Standard", "Prototype"],
};

/** Static definition of the Factory pipeline shape. States come from the backend only. */
const PIPELINE_TEMPLATE: PipelineStep[] = [
  "Requirements",
  "Architecture",
  "Agent Planning",
  "Code Generation",
  "Testing",
  "Validation",
  "Quality Gate",
  "Artifact Delivery",
].map((name) => ({
  id: name.toLowerCase().replace(/\s+/g, "_"),
  name,
  state: "pending" as const,
}));

function GenerationPage() {
  const navigate = useNavigate();
  const mutation = useStartGeneration();
  const [requirement, setRequirement] = useState("");
  const [config, setConfig] = useState({
    technology: "Auto",
    architecture: "Auto",
    database: "Auto",
    provider: "Auto",
    qualityLevel: "Production",
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  const submit = () => {
    const parsed = generationRequestSchema.safeParse({ requirement, ...config });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Invalid generation request.");
      return;
    }
    setValidationError(null);
    mutation.mutate(parsed.data, {
      onSuccess: (result) => {
        toast.success("Generation accepted by the Factory");
        void navigate({ to: "/executions/$executionId", params: { executionId: result.executionId } });
      },
      onError: () => {
        toast.error("The Factory did not accept the generation request");
      },
    });
  };

  return (
    <>
      <PageHeader
        title="What do you want to build?"
        description="Describe the outcome. The Factory resolves the agents, architecture and execution graph."
      />
      <DemoNotice context="this screen" />

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="panel p-4 lg:col-span-2">
          <Label htmlFor="requirement" className="mono-label">
            Requirement
          </Label>
          <Textarea
            id="requirement"
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="Describe your product, feature, or software requirement..."
            className="mt-2 min-h-64 resize-y bg-background font-mono text-sm leading-relaxed"
            aria-describedby="requirement-help"
          />
          <p id="requirement-help" className="mt-2 text-xs text-muted-foreground">
            Plain language is enough. You do not choose agents — the Factory plans the execution
            graph internally.
          </p>
          {validationError && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {validationError}
            </p>
          )}
        </section>

        <section className="panel flex flex-col gap-3 p-4">
          <h2 className="mono-label">Configuration</h2>
          {(
            [
              ["Technology", "technology"],
              ["Architecture", "architecture"],
              ["Database", "database"],
              ["AI Provider", "provider"],
              ["Quality Level", "qualityLevel"],
            ] as const
          ).map(([label, key]) => (
            <div key={key} className="flex flex-col gap-1.5">
              <Label htmlFor={`cfg-${key}`} className="text-xs text-muted-foreground">
                {label}
              </Label>
              <Select
                value={config[key]}
                onValueChange={(v) => setConfig((c) => ({ ...c, [key]: v }))}
              >
                <SelectTrigger id={`cfg-${key}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPTIONS[key].map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          <Button className="mt-2" onClick={submit} disabled={mutation.isPending}>
            <Sparkles className="size-4" aria-hidden="true" />
            {mutation.isPending ? "Submitting to Factory…" : "Generate Project"}
          </Button>
        </section>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="pipeline-preview">
        <h2 id="pipeline-preview" className="text-sm font-semibold">
          Generation pipeline
        </h2>
        <p className="text-xs text-muted-foreground">
          Every step below reflects backend state only. Until the Factory reports progress, all
          steps stay <span className="font-mono">pending</span> — the Console never simulates
          execution.
        </p>
        <div className="panel p-4">
          <ExecutionPipeline steps={PIPELINE_TEMPLATE} />
        </div>
      </section>

      {mutation.isError && <ErrorState error={mutation.error} title="Generation not started" />}
    </>
  );
}
