import { Link } from "@tanstack/react-router";
import { ExecutionStatusBadge, QualityBadge } from "./StatusBadge";
import { formatDuration, formatRelative } from "@/lib/format";
import type { Execution } from "@/types/factory";

export function ExecutionTable({
  executions,
  showId = true,
}: {
  executions: Execution[];
  showId?: boolean;
}) {
  return (
    <>
      {/* Desktop / laptop: dense table */}
      <div className="panel hidden overflow-x-auto md:block">
        <table className="factory-table w-full border-collapse text-sm" data-density="compact">
          <caption className="sr-only">Factory executions</caption>
          <thead>
            <tr className="border-b border-border text-left">
              {showId && <Th>Execution</Th>}
              <Th>Project</Th>
              <Th>Workflow</Th>
              <Th>Status</Th>
              <Th>Started</Th>
              <Th>Duration</Th>
              <Th>Quality</Th>
            </tr>
          </thead>
          <tbody>
            {executions.map((e) => (
              <tr key={e.id} className="border-b border-border last:border-0 hover:bg-accent/40">
                {showId && (
                  <td className="px-4 py-2.5">
                    <Link
                      to="/executions/$executionId"
                      params={{ executionId: e.id }}
                      className="font-mono text-xs text-primary hover:underline"
                    >
                      {e.id}
                    </Link>
                  </td>
                )}
                <td className="px-4 py-2.5">{e.projectName}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{e.workflow}</td>
                <td className="px-4 py-2.5">
                  <ExecutionStatusBadge status={e.status} />
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{formatRelative(e.startedAt)}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{formatDuration(e.durationMs)}</td>
                <td className="px-4 py-2.5">
                  <QualityBadge status={e.quality} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <ul className="grid gap-2 md:hidden">
        {executions.map((e) => (
          <li key={e.id} className="panel p-3">
            <div className="flex items-center justify-between gap-2">
              <Link
                to="/executions/$executionId"
                params={{ executionId: e.id }}
                className="font-mono text-xs text-primary hover:underline"
              >
                {e.id}
              </Link>
              <ExecutionStatusBadge status={e.status} />
            </div>
            <div className="mt-2 text-sm font-medium">{e.projectName}</div>
            <div className="text-xs text-muted-foreground">{e.workflow}</div>
            <div className="mono-label mt-2 flex flex-wrap gap-3">
              <span>{formatRelative(e.startedAt)}</span>
              <span>{formatDuration(e.durationMs)}</span>
            </div>
            <div className="mt-2">
              <QualityBadge status={e.quality} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th scope="col" className="px-4 py-2.5 mono-label font-medium">
      {children}
    </th>
  );
}
