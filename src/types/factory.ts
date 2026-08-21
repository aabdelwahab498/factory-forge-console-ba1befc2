/**
 * Typed models mirroring the Universal AI Software Factory API contracts.
 * The backend is the source of truth — these types describe what the Console
 * expects to receive, nothing more.
 */

export type DataSource = "live" | "demo";

/** Explicit, honest state model. Never assume success. */
export type ResourceState =
  | "idle"
  | "loading"
  | "running"
  | "success"
  | "warning"
  | "error"
  | "unknown";

export type ExecutionStatus =
  | "queued"
  | "running"
  | "validating"
  | "passed"
  | "failed"
  | "cancelled"
  | "unknown";

export type GateStatus = "pass" | "fail" | "warning" | "not_available";

export type ComponentStatus = "operational" | "degraded" | "down" | "unknown";

export interface FactoryHealthComponent {
  id: string;
  name: string;
  status: ComponentStatus;
  detail?: string;
}

export interface FactoryHealth {
  status: ComponentStatus;
  version: string;
  environment: string;
  components: FactoryHealthComponent[];
}

export interface FactoryStats {
  activeProjects: number;
  runningExecutions: number;
  successfulGenerations: number;
  qualityGatePassRate: number | null;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technology: string;
  language: string;
  status: "generated" | "generating" | "draft" | "failed" | "unknown";
  quality: GateStatus;
  lastExecutionAt: string | null;
  updatedAt: string;
}

export type PipelineStepState =
  | "pending"
  | "running"
  | "completed"
  | "warning"
  | "failed"
  | "skipped";

export interface PipelineStep {
  id: string;
  name: string;
  state: PipelineStepState;
  startedAt?: string | null;
  durationMs?: number | null;
  message?: string;
}

export interface Execution {
  id: string;
  projectId: string;
  projectName: string;
  workflow: string;
  status: ExecutionStatus;
  startedAt: string;
  durationMs: number | null;
  quality: GateStatus;
}

export interface LogEntry {
  ts: string;
  level: "debug" | "info" | "warn" | "error";
  source: string;
  message: string;
}

export interface ExecutionError {
  code: string;
  stage: string;
  message: string;
  hint?: string;
}

export interface ExecutionDetail extends Execution {
  pipeline: PipelineStep[];
  logs: LogEntry[];
  artifactIds: string[];
  qualityReportId: string | null;
  errors: ExecutionError[];
}

export type ArtifactType =
  | "source_code"
  | "architecture"
  | "documentation"
  | "tests"
  | "report"
  | "configuration"
  | "build";

export interface Artifact {
  id: string;
  name: string;
  type: ArtifactType;
  projectId: string;
  projectName: string;
  createdAt: string;
  sizeBytes: number | null;
  status: "available" | "pending" | "expired" | "unknown";
  path?: string;
  preview?: string;
}

export interface QualityCheck {
  id: string;
  name: string;
  status: GateStatus;
  message: string;
  timestamp: string | null;
  evidence?: string;
}

export interface QualityCategory {
  id: string;
  name: string;
  status: GateStatus;
  checks: QualityCheck[];
}

export interface QualityReport {
  id: string;
  projectId: string | null;
  overall: GateStatus;
  passed: number;
  failed: number;
  warnings: number;
  validationRate: number | null;
  categories: QualityCategory[];
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  capability: string;
  status: "ready" | "busy" | "offline" | "unknown";
  currentTask: string | null;
  lastActivityAt: string | null;
}

export interface Workflow {
  id: string;
  name: string;
  version: string;
  description: string;
  stages: string[];
  status: "available" | "disabled" | "unknown";
  lastRunAt: string | null;
}

export interface ActivityEvent {
  id: string;
  ts: string;
  kind: "execution" | "quality" | "artifact" | "system";
  message: string;
  status: ResourceState;
}

export interface GenerationRequest {
  requirement: string;
  technology: string;
  architecture: string;
  database: string;
  provider: string;
  qualityLevel: string;
}

export interface GenerationAccepted {
  executionId: string;
  projectId: string;
  accepted: boolean;
}

/* ------------------------------------------------------------------ *
 * Capability catalog — the Factory backend is the source of truth for
 * project types, technologies and configuration options. The Console
 * only renders whatever the catalog adapter returns.
 * ------------------------------------------------------------------ */

export type ProjectTypeId =
  | "web_application"
  | "website"
  | "mobile_application"
  | "backend_api"
  | "ai_service"
  | "full_stack"
  | "custom";

/** A configurable slot (frontend, backend, database, ai, apiContract, technology…). */
export interface CapabilitySlot {
  /** Key written into GenerationConfiguration. */
  id: string;
  label: string;
  required: boolean;
  /** Technology ids valid for this slot, resolved against catalog.technologies. */
  optionIds: string[];
}

export interface FactoryTechnology {
  id: string;
  name: string;
  description: string;
  category: string;
  projectTypes: string[];
  languages?: string[];
  frameworks?: string[];
  capabilities?: string[];
}

export interface FactoryProjectType {
  id: string;
  name: string;
  description: string;
  examples: string[];
  /** Factory categories that execute this project type. */
  factories: string[];
  slots: CapabilitySlot[];
}

export interface FactoryCapabilityCatalog {
  projectTypes: FactoryProjectType[];
  technologies: FactoryTechnology[];
  qualityLevels: string[];
}

export interface FactoryClassification {
  projectTypeId: string;
  /** Only rendered when the backend actually returns one. Never fabricated. */
  confidence: number | null;
  /** slotId -> technology id */
  recommended: Record<string, string>;
  factories: string[];
  rationale?: string;
}

export interface GenerationConfiguration {
  requirement: string;
  projectType?: string | undefined;
  /** slotId -> technology id */
  selections: Record<string, string>;
  qualityLevel: string;
}
