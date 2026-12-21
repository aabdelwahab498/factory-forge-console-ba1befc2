import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/factory/PageHeader";
import { HealthIndicator } from "@/components/factory/HealthIndicator";
import { DataModeBadge, DEMO_PRESENTATION } from "@/components/factory/DataModeBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FACTORY_API_URL, IS_CONFIGURED } from "@/api/client";
import { useFactoryHealth } from "@/hooks/use-factory";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Factory Console" },
      {
        name: "description",
        content:
          "Console settings: Factory runtime information, API connection, execution defaults and appearance.",
      },
      { property: "og:title", content: "Settings · Factory Console" },
      {
        property: "og:description",
        content: "Configure how the Console connects to and displays the Factory.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const health = useFactoryHealth();
  const [density, setDensity] = useState("comfortable");
  const [theme, setTheme] = useState("dark");
  const [timeout_, setTimeout_] = useState("900");
  const [retries, setRetries] = useState("1");
  const [qualityLevel, setQualityLevel] = useState("Production");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.dataset["density"] = density === "compact" ? "compact" : "";
  }, [theme, density]);

  return (
    <>
      <PageHeader
        title="Settings"
        description="Console-side preferences. Factory behaviour itself is owned by the backend."
      />

      <Section title="Factory">
        <Field
          label="Version"
          value={DEMO_PRESENTATION ? "v1.0-demo" : (health.data?.version ?? "unknown")}
        />
        <Field
          label="Environment"
          value={DEMO_PRESENTATION ? "Demo" : (health.data?.environment ?? "unknown")}
        />
        <div>
          <span className="mono-label">Runtime status</span>
          <div className="mt-1">
            <HealthIndicator status={health.data?.status ?? "unknown"} />
          </div>
        </div>
      </Section>

      <Section title="API">
        <div className="sm:col-span-2">
          <Label htmlFor="api-url" className="mono-label">
            Backend URL
          </Label>
          <Input
            id="api-url"
            readOnly
            value={FACTORY_API_URL || "Not configured (VITE_FACTORY_API_URL)"}
            className="mt-1 font-mono text-xs"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Set through environment configuration only. Credentials are never stored in the Console.
          </p>
        </div>
        <div>
          <span className="mono-label">Connection</span>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <HealthIndicator
              status={IS_CONFIGURED ? (health.isError ? "down" : "operational") : "unknown"}
              text={
                IS_CONFIGURED ? (health.isError ? "Unreachable" : "Connected") : "Not configured"
              }
            />
            <DataModeBadge />
            <Button size="sm" variant="outline" onClick={() => void health.refetch()}>
              Retry connection
            </Button>
          </div>
        </div>
      </Section>

      <Section title="Execution defaults">
        <div>
          <Label htmlFor="timeout" className="mono-label">
            Default timeout (seconds)
          </Label>
          <Input
            id="timeout"
            type="number"
            min={30}
            value={timeout_}
            onChange={(e) => setTimeout_(e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="retries" className="mono-label">
            Retry policy (attempts)
          </Label>
          <Input
            id="retries"
            type="number"
            min={0}
            max={5}
            value={retries}
            onChange={(e) => setRetries(e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="quality-default" className="mono-label">
            Default quality level
          </Label>
          <Select value={qualityLevel} onValueChange={setQualityLevel}>
            <SelectTrigger id="quality-default" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["Production", "Standard", "Prototype"].map((q) => (
                <SelectItem key={q} value={q}>
                  {q}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-3">
          These preferences are applied to new generation requests submitted from this Console; the
          Factory remains the authority on execution policy.
        </p>
      </Section>

      <Section title="Appearance">
        <div>
          <Label htmlFor="theme" className="mono-label">
            Theme
          </Label>
          <Select value={theme} onValueChange={setTheme}>
            <SelectTrigger id="theme" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dark">Dark (default)</SelectItem>
              <SelectItem value="light">Light</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="density" className="mono-label">
            Density
          </Label>
          <Select value={density} onValueChange={setDensity}>
            <SelectTrigger id="density" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="comfortable">Comfortable</SelectItem>
              <SelectItem value="compact">Compact</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Section>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-4">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="mono-label">{label}</span>
      <p className="mt-1 font-mono text-sm">{value}</p>
    </div>
  );
}
