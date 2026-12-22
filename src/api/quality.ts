import { factoryFetch } from "./client";
import { asRecord, list, num, str, time, unwrap, type Raw } from "./normalize";
import type { GateStatus, QualityCheck, QualityReport } from "@/types/factory";

function gate(value: string | null): GateStatus {
  const v = (value ?? "").toLowerCase();
  if (v === "pass" || v === "passed" || v === "ok" || v === "success") return "pass";
  if (v === "fail" || v === "failed" || v === "error") return "fail";
  if (v === "warning" || v === "warn") return "warning";
  return "not_available";
}

function toCheck(raw: Raw, index: number): QualityCheck {
  const evidence = str(raw, "evidence", "details", "output");
  return {
    id: str(raw, "id", "key") ?? `check_${index}`,
    name: str(raw, "name", "title", "check") ?? `Check ${index + 1}`,
    status: gate(str(raw, "status", "result", "state")),
    message: str(raw, "message", "description", "detail") ?? "",
    timestamp: time(raw, "timestamp", "ts", "checkedAt"),
    ...(evidence ? { evidence } : {}),
  };
}

function toReport(payload: unknown, fallbackId: string): QualityReport {
  const raw = unwrap(payload, "quality", "report");
  return {
    id: str(raw, "id", "reportId") ?? fallbackId,
    projectId: str(raw, "projectId", "project_id"),
    overall: gate(str(raw, "overall", "status", "result")),
    passed: num(raw, "passed", "passedCount", "passCount") ?? 0,
    failed: num(raw, "failed", "failedCount", "failCount") ?? 0,
    warnings: num(raw, "warnings", "warningCount") ?? 0,
    validationRate: num(raw, "validationRate", "passRate", "score"),
    categories: list(raw, "categories", "groups", "sections").map((cat, i) => ({
      id: str(cat, "id", "key") ?? `category_${i}`,
      name: str(cat, "name", "title") ?? `Category ${i + 1}`,
      status: gate(str(cat, "status", "result")),
      checks: list(cat, "checks", "items", "validations").map(toCheck),
    })),
  };
}

export async function getQualityOverview(): Promise<QualityReport> {
  const payload = await factoryFetch<unknown>("/v1/quality");
  // The Factory lists one retrospective per project plus a "global" one; the
  // overview is the global report (or the first reported) loaded in full.
  if (Array.isArray(payload) && payload.length > 0) {
    const entries = payload.map(asRecord);
    const entry = entries.find((e) => str(e, "projectId") === "global") ?? entries[0] ?? {};
    const id = str(entry, "projectId", "retrospectiveId", "id");
    if (id) return getQualityReport(id);
  }
  return toReport(payload, "quality_overview");
}

export async function getQualityReport(id: string): Promise<QualityReport> {
  return toReport(await factoryFetch<unknown>(`/v1/quality/reports/${id}`), id);
}
