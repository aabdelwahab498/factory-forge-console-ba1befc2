/**
 * DEVELOPMENT FIXTURES — NOT REAL FACTORY DATA.
 *
 * These values are only served while `VITE_FACTORY_API_URL` is unset, and the
 * UI labels every screen as DEMO DATA in that mode. Replacing them with real
 * endpoints requires no UI changes: see the adapters in src/api/*.ts.
 */
import type {
  ActivityEvent,
  Agent,
  Artifact,
  ExecutionDetail,
  FactoryHealth,
  FactoryStats,
  Project,
  QualityReport,
  Workflow,
} from "@/types/factory";

const now = Date.now();
const ago = (min: number) => new Date(now - min * 60_000).toISOString();

export const demoHealth: FactoryHealth = {
  status: "operational",
  version: "1.0.0",
  environment: "development",
  components: [
    { id: "runtime", name: "Runtime", status: "operational" },
    { id: "api", name: "API", status: "operational" },
    { id: "generation", name: "Generation Engine", status: "operational" },
    { id: "quality", name: "Quality Engine", status: "operational" },
    { id: "workspace", name: "Workspace Manager", status: "operational" },
  ],
};

export const demoStats: FactoryStats = {
  activeProjects: 12,
  runningExecutions: 3,
  successfulGenerations: 48,
  qualityGatePassRate: 98.4,
};

export const demoProjects: Project[] = [
  {
    id: "prj_api_test",
    name: "API Test Proj",
    description: "Reference service used to exercise the generation pipeline end to end.",
    technology: "FastAPI",
    language: "Python",
    status: "generated",
    quality: "pass",
    lastExecutionAt: ago(2),
    updatedAt: ago(2),
  },
  {
    id: "prj_billing",
    name: "Billing Core",
    description: "Subscription billing service with invoicing and dunning workflows.",
    technology: "NestJS",
    language: "TypeScript",
    status: "generating",
    quality: "not_available",
    lastExecutionAt: ago(6),
    updatedAt: ago(6),
  },
  {
    id: "prj_ledger",
    name: "Ledger Engine",
    description: "Double-entry ledger with immutable journal and reconciliation jobs.",
    technology: "Go",
    language: "Go",
    status: "generated",
    quality: "warning",
    lastExecutionAt: ago(94),
    updatedAt: ago(90),
  },
  {
    id: "prj_portal",
    name: "Ops Portal",
    description: "Internal operations portal for support and account administration.",
    technology: "React",
    language: "TypeScript",
    status: "failed",
    quality: "fail",
    lastExecutionAt: ago(210),
    updatedAt: ago(205),
  },
  {
    id: "prj_ingest",
    name: "Event Ingest",
    description: "High-throughput event ingestion with schema contracts and replay.",
    technology: "Rust",
    language: "Rust",
    status: "draft",
    quality: "not_available",
    lastExecutionAt: null,
    updatedAt: ago(1440),
  },
  {
    id: "prj_search",
    name: "Search Service",
    description: "Vector + keyword hybrid search API with tenant isolation.",
    technology: "FastAPI",
    language: "Python",
    status: "generated",
    quality: "pass",
    lastExecutionAt: ago(320),
    updatedAt: ago(300),
  },
];

const pipelineNames = [
  "Requirements",
  "Architecture",
  "Agent Planning",
  "Code Generation",
  "Testing",
  "Validation",
  "Quality Gate",
  "Artifact Delivery",
];

function buildPipeline(completedThrough: number, current?: "running" | "failed" | "warning") {
  return pipelineNames.map((name, i) => ({
    id: name.toLowerCase().replace(/\s+/g, "_"),
    name,
    state:
      i < completedThrough
        ? ("completed" as const)
        : i === completedThrough
          ? ((current ?? "pending") as "running" | "failed" | "warning" | "pending")
          : ("pending" as const),
    durationMs: i < completedThrough ? 4000 + i * 2300 : null,
    startedAt: i <= completedThrough ? ago(20 - i) : null,
  }));
}

export const demoExecutions: ExecutionDetail[] = [
  {
    id: "exe_9f31c4",
    projectId: "prj_api_test",
    projectName: "API Test Proj",
    workflow: "Feature Development",
    status: "passed",
    startedAt: ago(2),
    durationMs: 184_000,
    quality: "pass",
    pipeline: buildPipeline(8),
    artifactIds: ["art_src_api", "art_arch_api", "art_tests_api"],
    qualityReportId: "qr_api_test",
    errors: [],
    logs: [
      { ts: ago(4), level: "info", source: "control-plane", message: "Execution accepted, workflow=feature-development" },
      { ts: ago(4), level: "info", source: "architecture", message: "Architecture plan resolved: layered service, PostgreSQL" },
      { ts: ago(3), level: "info", source: "generation", message: "Generated 42 files across 9 modules" },
      { ts: ago(3), level: "info", source: "testing", message: "Test suite executed: 68 passed, 0 failed" },
      { ts: ago(2), level: "info", source: "quality", message: "Quality gate evaluation: PASS" },
    ],
  },
  {
    id: "exe_71ba02",
    projectId: "prj_billing",
    projectName: "Billing Core",
    workflow: "Feature Development",
    status: "running",
    startedAt: ago(6),
    durationMs: null,
    quality: "not_available",
    pipeline: buildPipeline(3, "running"),
    artifactIds: [],
    qualityReportId: null,
    errors: [],
    logs: [
      { ts: ago(6), level: "info", source: "control-plane", message: "Execution accepted, workflow=feature-development" },
      { ts: ago(5), level: "info", source: "planning", message: "Agent graph resolved: 6 agents scheduled" },
      { ts: ago(4), level: "info", source: "generation", message: "Generating domain layer…" },
    ],
  },
  {
    id: "exe_44de19",
    projectId: "prj_ledger",
    projectName: "Ledger Engine",
    workflow: "Hardening",
    status: "validating",
    startedAt: ago(18),
    durationMs: null,
    quality: "not_available",
    pipeline: buildPipeline(5, "running"),
    artifactIds: ["art_arch_ledger"],
    qualityReportId: null,
    errors: [],
    logs: [
      { ts: ago(18), level: "info", source: "control-plane", message: "Execution accepted, workflow=hardening" },
      { ts: ago(12), level: "warn", source: "validation", message: "Contract drift detected in ledger.v2 schema" },
    ],
  },
  {
    id: "exe_02fa77",
    projectId: "prj_portal",
    projectName: "Ops Portal",
    workflow: "Feature Development",
    status: "failed",
    startedAt: ago(210),
    durationMs: 96_000,
    quality: "fail",
    pipeline: buildPipeline(4, "failed"),
    artifactIds: ["art_report_portal"],
    qualityReportId: "qr_portal",
    errors: [
      {
        code: "TEST_SUITE_FAILURE",
        stage: "Testing",
        message: "12 of 140 tests failed in the account administration module.",
        hint: "Inspect the generated test report artifact for failing assertions.",
      },
    ],
    logs: [
      { ts: ago(210), level: "info", source: "control-plane", message: "Execution accepted" },
      { ts: ago(208), level: "error", source: "testing", message: "Test suite failed: 12 failures" },
      { ts: ago(208), level: "error", source: "quality", message: "Quality gate evaluation: FAIL" },
    ],
  },
  {
    id: "exe_10cc84",
    projectId: "prj_search",
    projectName: "Search Service",
    workflow: "Feature Development",
    status: "passed",
    startedAt: ago(320),
    durationMs: 240_000,
    quality: "pass",
    pipeline: buildPipeline(8),
    artifactIds: ["art_src_search"],
    qualityReportId: "qr_api_test",
    errors: [],
    logs: [{ ts: ago(320), level: "info", source: "control-plane", message: "Execution accepted" }],
  },
  {
    id: "exe_5581ab",
    projectId: "prj_ingest",
    projectName: "Event Ingest",
    workflow: "Scaffold",
    status: "queued",
    startedAt: ago(1),
    durationMs: null,
    quality: "not_available",
    pipeline: buildPipeline(0),
    artifactIds: [],
    qualityReportId: null,
    errors: [],
    logs: [{ ts: ago(1), level: "info", source: "control-plane", message: "Execution queued" }],
  },
];

export const demoArtifacts: Artifact[] = [
  {
    id: "art_src_api",
    name: "api-test-proj-src.tar.gz",
    type: "source_code",
    projectId: "prj_api_test",
    projectName: "API Test Proj",
    createdAt: ago(2),
    sizeBytes: 1_842_000,
    status: "available",
    path: "/workspaces/prj_api_test/src",
  },
  {
    id: "art_arch_api",
    name: "architecture-decision-record.md",
    type: "architecture",
    projectId: "prj_api_test",
    projectName: "API Test Proj",
    createdAt: ago(3),
    sizeBytes: 24_100,
    status: "available",
    preview: "# ADR-001 Layered service\n\nContext: generated FastAPI service with PostgreSQL persistence.",
  },
  {
    id: "art_tests_api",
    name: "test-report.xml",
    type: "tests",
    projectId: "prj_api_test",
    projectName: "API Test Proj",
    createdAt: ago(2),
    sizeBytes: 88_400,
    status: "available",
  },
  {
    id: "art_arch_ledger",
    name: "ledger-architecture.svg",
    type: "architecture",
    projectId: "prj_ledger",
    projectName: "Ledger Engine",
    createdAt: ago(90),
    sizeBytes: 310_000,
    status: "available",
  },
  {
    id: "art_report_portal",
    name: "quality-report.json",
    type: "report",
    projectId: "prj_portal",
    projectName: "Ops Portal",
    createdAt: ago(205),
    sizeBytes: 42_000,
    status: "available",
  },
  {
    id: "art_src_search",
    name: "search-service-src.tar.gz",
    type: "source_code",
    projectId: "prj_search",
    projectName: "Search Service",
    createdAt: ago(300),
    sizeBytes: 2_410_000,
    status: "available",
  },
  {
    id: "art_docs_search",
    name: "openapi.yaml",
    type: "documentation",
    projectId: "prj_search",
    projectName: "Search Service",
    createdAt: ago(300),
    sizeBytes: 61_000,
    status: "available",
  },
  {
    id: "art_cfg_billing",
    name: "deployment.config.yaml",
    type: "configuration",
    projectId: "prj_billing",
    projectName: "Billing Core",
    createdAt: ago(6),
    sizeBytes: 8_200,
    status: "pending",
  },
];

export const demoQualityReports: Record<string, QualityReport> = {
  qr_api_test: {
    id: "qr_api_test",
    projectId: "prj_api_test",
    overall: "pass",
    passed: 24,
    failed: 0,
    warnings: 2,
    validationRate: 98.4,
    categories: [
      {
        id: "architecture",
        name: "Architecture",
        status: "pass",
        checks: [
          { id: "layering", name: "Layer boundaries respected", status: "pass", message: "No inbound dependencies from domain to infrastructure.", timestamp: ago(2) },
          { id: "adr", name: "ADR present", status: "pass", message: "ADR-001 generated and linked to artifacts.", timestamp: ago(2), evidence: "art_arch_api" },
        ],
      },
      {
        id: "code",
        name: "Code Validation",
        status: "pass",
        checks: [
          { id: "typecheck", name: "Static analysis", status: "pass", message: "0 errors, 3 informational findings.", timestamp: ago(2) },
          { id: "lint", name: "Style conformance", status: "pass", message: "Formatter and linter clean.", timestamp: ago(2) },
        ],
      },
      {
        id: "security",
        name: "Security",
        status: "pass",
        checks: [
          { id: "deps", name: "Dependency audit", status: "pass", message: "No known vulnerable dependencies.", timestamp: ago(2) },
          { id: "secrets", name: "Secret scanning", status: "pass", message: "No credentials found in generated sources.", timestamp: ago(2) },
        ],
      },
      {
        id: "tests",
        name: "Tests",
        status: "pass",
        checks: [
          { id: "unit", name: "Unit suite", status: "pass", message: "68 passed, 0 failed.", timestamp: ago(2), evidence: "art_tests_api" },
          { id: "coverage", name: "Coverage threshold", status: "warning", message: "Coverage 81% (target 85%).", timestamp: ago(2) },
        ],
      },
      {
        id: "contracts",
        name: "Contracts",
        status: "pass",
        checks: [
          { id: "openapi", name: "API contract validity", status: "pass", message: "OpenAPI document validates against 3.1 schema.", timestamp: ago(2) },
        ],
      },
      {
        id: "generation",
        name: "Generation",
        status: "pass",
        checks: [
          { id: "completeness", name: "Requirement coverage", status: "pass", message: "All 14 requirements mapped to generated modules.", timestamp: ago(2) },
          { id: "determinism", name: "Deterministic rebuild", status: "warning", message: "Rebuild produced 2 non-deterministic files.", timestamp: ago(2) },
        ],
      },
    ],
  },
  qr_portal: {
    id: "qr_portal",
    projectId: "prj_portal",
    overall: "fail",
    passed: 16,
    failed: 3,
    warnings: 4,
    validationRate: 72.1,
    categories: [
      {
        id: "architecture",
        name: "Architecture",
        status: "pass",
        checks: [
          { id: "layering", name: "Layer boundaries respected", status: "pass", message: "No violations detected.", timestamp: ago(205) },
        ],
      },
      {
        id: "code",
        name: "Code Validation",
        status: "warning",
        checks: [
          { id: "typecheck", name: "Static analysis", status: "warning", message: "9 implicit any findings.", timestamp: ago(205) },
        ],
      },
      {
        id: "security",
        name: "Security",
        status: "pass",
        checks: [
          { id: "secrets", name: "Secret scanning", status: "pass", message: "Clean.", timestamp: ago(205) },
        ],
      },
      {
        id: "tests",
        name: "Tests",
        status: "fail",
        checks: [
          { id: "unit", name: "Unit suite", status: "fail", message: "12 of 140 tests failed.", timestamp: ago(205), evidence: "art_report_portal" },
        ],
      },
      {
        id: "contracts",
        name: "Contracts",
        status: "not_available",
        checks: [
          { id: "openapi", name: "API contract validity", status: "not_available", message: "Contract validation did not run for this execution.", timestamp: null },
        ],
      },
      {
        id: "generation",
        name: "Generation",
        status: "fail",
        checks: [
          { id: "completeness", name: "Requirement coverage", status: "fail", message: "3 requirements have no corresponding module.", timestamp: ago(205) },
        ],
      },
    ],
  },
};

export const demoAgents: Agent[] = [
  { id: "ag_backend", name: "Backend Engineer", role: "Code Generation", capability: "Service, domain and persistence layers", status: "ready", currentTask: null, lastActivityAt: ago(2) },
  { id: "ag_architect", name: "Solution Architect", role: "Architecture", capability: "System decomposition and ADRs", status: "busy", currentTask: "Billing Core · architecture plan", lastActivityAt: ago(1) },
  { id: "ag_frontend", name: "Frontend Engineer", role: "Code Generation", capability: "UI, state and routing layers", status: "ready", currentTask: null, lastActivityAt: ago(40) },
  { id: "ag_qa", name: "QA Engineer", role: "Testing", capability: "Test synthesis and execution", status: "busy", currentTask: "Ledger Engine · regression suite", lastActivityAt: ago(3) },
  { id: "ag_security", name: "Security Reviewer", role: "Validation", capability: "Dependency and secret analysis", status: "ready", currentTask: null, lastActivityAt: ago(18) },
  { id: "ag_release", name: "Release Manager", role: "Delivery", capability: "Artifact packaging and delivery", status: "offline", currentTask: null, lastActivityAt: ago(600) },
];

export const demoWorkflows: Workflow[] = [
  {
    id: "wf_feature",
    name: "Feature Development",
    version: "v1.0",
    description: "Requirements → Architecture → Code → QA → Quality Gate",
    stages: ["Requirements", "Architecture", "Code", "QA", "Quality Gate"],
    status: "available",
    lastRunAt: ago(2),
  },
  {
    id: "wf_scaffold",
    name: "Scaffold",
    version: "v1.2",
    description: "Requirements → Architecture → Project skeleton → Contracts",
    stages: ["Requirements", "Architecture", "Skeleton", "Contracts"],
    status: "available",
    lastRunAt: ago(1),
  },
  {
    id: "wf_hardening",
    name: "Hardening",
    version: "v0.9",
    description: "Static analysis → Security review → Tests → Quality Gate",
    stages: ["Analysis", "Security", "Tests", "Quality Gate"],
    status: "available",
    lastRunAt: ago(18),
  },
  {
    id: "wf_migration",
    name: "Migration",
    version: "v0.4",
    description: "Inventory → Target architecture → Incremental port → Validation",
    stages: ["Inventory", "Target", "Port", "Validation"],
    status: "disabled",
    lastRunAt: null,
  },
];

export const demoActivity: ActivityEvent[] = [
  { id: "ev1", ts: ago(1), kind: "execution", message: "Execution exe_71ba02 entered Code Generation", status: "running" },
  { id: "ev2", ts: ago(2), kind: "quality", message: "Quality gate PASS for API Test Proj", status: "success" },
  { id: "ev3", ts: ago(3), kind: "artifact", message: "3 artifacts delivered for API Test Proj", status: "success" },
  { id: "ev4", ts: ago(12), kind: "quality", message: "Contract drift warning on Ledger Engine", status: "warning" },
  { id: "ev5", ts: ago(30), kind: "system", message: "Generation Engine scaled to 4 workers", status: "idle" },
  { id: "ev6", ts: ago(205), kind: "execution", message: "Execution exe_02fa77 failed at Testing", status: "error" },
];
