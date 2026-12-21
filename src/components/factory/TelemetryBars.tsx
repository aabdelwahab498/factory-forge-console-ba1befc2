export function TelemetryBars({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: number | null; display?: string }[];
}) {
  const maximum = Math.max(1, ...rows.map((row) => row.value ?? 0));
  return (
    <section className="panel p-5 sm:p-6" aria-label={title}>
      <h2 className="mb-5 text-base font-medium">{title}</h2>
      <dl className="space-y-5">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-2 flex min-w-0 justify-between gap-3 text-xs">
              <dt className="truncate text-muted-foreground">{row.label}</dt>
              <dd className="shrink-0 font-mono">
                {row.display ??
                  (row.value == null ? "Not reported" : row.value.toLocaleString("en-US"))}
              </dd>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div
                className="telemetry-fill"
                style={{
                  width: row.value == null ? "0%" : `${(Math.max(0, row.value) / maximum) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </dl>
      <p className="mono-label mt-5 text-[9px]">Reported Factory values · no estimated history</p>
    </section>
  );
}
