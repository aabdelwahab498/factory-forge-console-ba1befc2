import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/factory/PageHeader";
import { BackendNotice } from "@/components/factory/DataModeBadge";
import { StatusBadge, type BadgeTone } from "@/components/factory/StatusBadge";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/factory/States";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useArtifacts } from "@/hooks/use-factory";
import { formatBytes, formatRelative, formatTime } from "@/lib/format";
import type { Artifact, ArtifactType } from "@/types/factory";

export const Route = createFileRoute("/artifacts")({
  head: () => ({
    meta: [
      { title: "Artifacts · Factory Console" },
      {
        name: "description",
        content:
          "Browse source code, architecture, documentation, tests, reports and build artifacts produced by the Factory.",
      },
      { property: "og:title", content: "Artifacts · Factory Console" },
      {
        property: "og:description",
        content: "Every artifact the Universal AI Software Factory has delivered.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArtifactsPage,
});

const TYPES: ArtifactType[] = [
  "source_code",
  "architecture",
  "documentation",
  "tests",
  "report",
  "configuration",
  "build",
];

const statusTone: Record<Artifact["status"], BadgeTone> = {
  available: "success",
  pending: "active",
  expired: "neutral",
  unknown: "neutral",
};

function ArtifactsPage() {
  const artifacts = useArtifacts();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [selected, setSelected] = useState<Artifact | null>(null);

  const rows = useMemo(() => {
    let list = artifacts.data ?? [];
    if (type !== "all") list = list.filter((a) => a.type === type);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (a) => a.name.toLowerCase().includes(q) || a.projectName.toLowerCase().includes(q),
      );
    }
    return list;
  }, [artifacts.data, query, type]);

  return (
    <>
      <PageHeader title="Artifacts" description="Everything the Factory has delivered." />
      <BackendNotice context="this artifact browser" />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search artifacts"
            aria-label="Search artifacts"
            className="pl-8"
          />
        </div>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-48" aria-label="Filter by artifact type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t.replace("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {artifacts.isPending ? (
        <TableSkeleton rows={6} cols={6} />
      ) : artifacts.isError ? (
        <ErrorState error={artifacts.error} onRetry={() => void artifacts.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="No artifacts" description="No artifacts match the current filters." />
      ) : (
        <>
          <div className="panel hidden overflow-x-auto md:block">
            <table className="factory-table w-full border-collapse text-sm" data-density="compact">
              <caption className="sr-only">Factory artifacts</caption>
              <thead>
                <tr className="border-b border-border text-left">
                  {["Artifact", "Type", "Project", "Created", "Size", "Status"].map((h) => (
                    <th key={h} scope="col" className="mono-label px-4 py-2.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr
                    key={a.id}
                    tabIndex={0}
                    onClick={() => setSelected(a)}
                    onKeyDown={(e) => e.key === "Enter" && setSelected(a)}
                    className="cursor-pointer border-b border-border last:border-0 hover:bg-accent/40"
                  >
                    <td className="px-4 py-2.5 font-mono text-xs text-primary">{a.name}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {a.type.replace("_", " ")}
                    </td>
                    <td className="px-4 py-2.5">{a.projectName}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {formatRelative(a.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs">{formatBytes(a.sizeBytes)}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge tone={statusTone[a.status]} label={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="grid gap-2 md:hidden">
            {rows.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => setSelected(a)}
                  className="panel w-full p-3 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-primary">{a.name}</span>
                    <StatusBadge tone={statusTone[a.status]} label={a.status} />
                  </div>
                  <div className="mono-label mt-2 flex flex-wrap gap-3">
                    <span>{a.type.replace("_", " ")}</span>
                    <span>{a.projectName}</span>
                    <span>{formatBytes(a.sizeBytes)}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-mono text-sm">{selected?.name}</SheetTitle>
            <SheetDescription>{selected?.projectName}</SheetDescription>
          </SheetHeader>
          {selected && (
            <div className="flex flex-col gap-4 overflow-auto px-4 pb-6">
              <dl className="grid grid-cols-2 gap-3">
                <Detail label="Type" value={selected.type.replace("_", " ")} />
                <Detail label="Size" value={formatBytes(selected.sizeBytes)} />
                <Detail label="Created" value={formatTime(selected.createdAt)} />
                <Detail label="Status" value={selected.status} />
              </dl>
              {selected.path && (
                <div>
                  <span className="mono-label">Path</span>
                  <p className="mt-1 font-mono text-xs break-all">{selected.path}</p>
                </div>
              )}
              {selected.preview ? (
                <pre className="max-h-72 overflow-auto rounded-md border border-border bg-background/60 p-3 font-mono text-xs whitespace-pre-wrap">
                  {selected.preview}
                </pre>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No inline preview available from the Factory for this artifact.
                </p>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="mono-label">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}
