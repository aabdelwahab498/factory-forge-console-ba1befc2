/**
 * DEVELOPMENT FIXTURES — NOT REAL FACTORY CAPABILITIES.
 *
 * Served only while `VITE_FACTORY_API_URL` is unset. The shape mirrors the
 * capability contract the Factory Control Plane is expected to expose, so the
 * adapter in `src/api/capabilities.ts` can be pointed at the real endpoint
 * without touching any UI code.
 */
import type {
  FactoryCapabilityCatalog,
  FactoryClassification,
  FactoryTechnology,
} from "@/types/factory";

const tech = (
  id: string,
  name: string,
  description: string,
  category: string,
  projectTypes: string[],
): FactoryTechnology => ({ id, name, description, category, projectTypes });

const technologies: FactoryTechnology[] = [
  tech("react_ts", "React + TypeScript", "Modern frontend web application", "frontend", [
    "web_application",
    "website",
    "full_stack",
  ]),
  tech("nextjs_ts", "Next.js + TypeScript", "Full-stack React framework", "frontend", [
    "web_application",
    "website",
    "full_stack",
  ]),
  tech("astro", "Astro", "Content-first static website framework", "frontend", ["website"]),
  tech("flutter", "Flutter / Dart", "Cross-platform mobile application", "mobile", [
    "mobile_application",
  ]),
  tech("react_native", "React Native", "Cross-platform mobile with JavaScript", "mobile", [
    "mobile_application",
  ]),
  tech("aspnet_cs", "ASP.NET Core + C#", "Enterprise backend services", "backend", [
    "backend_api",
    "full_stack",
  ]),
  tech("fastapi_py", "FastAPI + Python", "High-performance Python API", "backend", [
    "backend_api",
    "ai_service",
    "full_stack",
  ]),
  tech("nestjs_ts", "NestJS + TypeScript", "Structured Node.js backend", "backend", [
    "backend_api",
    "full_stack",
  ]),
  tech("sqlserver", "SQL Server", "Relational database", "database", [
    "backend_api",
    "full_stack",
    "ai_service",
  ]),
  tech("postgres", "PostgreSQL", "Relational database", "database", [
    "backend_api",
    "full_stack",
    "ai_service",
    "web_application",
  ]),
  tech("no_database", "None", "No persistent storage required", "database", [
    "backend_api",
    "full_stack",
    "ai_service",
    "web_application",
    "website",
    "mobile_application",
    "custom",
  ]),
  tech("openapi", "OpenAPI", "REST contract specification", "contract", [
    "backend_api",
    "full_stack",
  ]),
  tech("graphql", "GraphQL", "Graph API contract", "contract", ["backend_api", "full_stack"]),
  tech("ai_none", "None", "No AI capability required", "ai", [
    "web_application",
    "website",
    "full_stack",
    "backend_api",
    "mobile_application",
    "custom",
  ]),
  tech("ai_llm", "LLM Service", "Managed large language model runtime", "ai", [
    "ai_service",
    "full_stack",
    "backend_api",
  ]),
  tech("ai_rag", "RAG Pipeline", "Retrieval augmented generation", "ai", [
    "ai_service",
    "full_stack",
  ]),
  tech("ai_auto", "Auto", "Factory selects the AI runtime", "ai", ["ai_service"]),
  tech("custom_auto", "Auto", "Factory selects the stack", "auto", ["custom"]),
];

const byCategory = (category: string, projectType: string) =>
  technologies.filter((t) => t.category === category && t.projectTypes.includes(projectType)).map((t) => t.id);

export const demoCapabilityCatalog: FactoryCapabilityCatalog = {
  technologies,
  qualityLevels: ["Production", "Standard", "Prototype"],
  projectTypes: [
    {
      id: "web_application",
      name: "Web Application",
      description: "Interactive browser applications.",
      examples: ["SaaS", "Admin dashboards", "Customer portals", "Business applications"],
      factories: ["Frontend Factory"],
      slots: [
        {
          id: "frontend",
          label: "Technology",
          required: true,
          optionIds: byCategory("frontend", "web_application"),
        },
        {
          id: "database",
          label: "Database",
          required: false,
          optionIds: byCategory("database", "web_application"),
        },
      ],
    },
    {
      id: "website",
      name: "Website",
      description: "Content-oriented or public websites.",
      examples: ["Corporate website", "Portfolio", "Landing page", "Documentation", "Blog"],
      factories: ["Frontend Factory", "Content Factory"],
      slots: [
        {
          id: "frontend",
          label: "Technology",
          required: true,
          optionIds: byCategory("frontend", "website"),
        },
      ],
    },
    {
      id: "mobile_application",
      name: "Mobile Application",
      description: "Android, iOS and cross-platform mobile apps.",
      examples: ["Android", "iOS", "Cross-platform"],
      factories: ["Mobile Factory"],
      slots: [
        {
          id: "mobile",
          label: "Technology",
          required: true,
          optionIds: byCategory("mobile", "mobile_application"),
        },
      ],
    },
    {
      id: "backend_api",
      name: "Backend / API",
      description: "Server-side applications and APIs.",
      examples: ["REST API", "GraphQL API", "Authentication service", "Business backend"],
      factories: ["Backend Factory", "API Contract Factory", "Database Factory"],
      slots: [
        {
          id: "backend",
          label: "Language & Framework",
          required: true,
          optionIds: byCategory("backend", "backend_api"),
        },
        {
          id: "database",
          label: "Database",
          required: true,
          optionIds: byCategory("database", "backend_api"),
        },
        {
          id: "apiContract",
          label: "API Contract",
          required: false,
          optionIds: byCategory("contract", "backend_api"),
        },
      ],
    },
    {
      id: "ai_service",
      name: "AI Service",
      description: "AI and ML powered services.",
      examples: ["AI APIs", "LLM services", "RAG systems", "AI agents"],
      factories: ["AI Factory", "Backend Factory"],
      slots: [
        {
          id: "backend",
          label: "Language & Framework",
          required: true,
          optionIds: byCategory("backend", "ai_service"),
        },
        { id: "ai", label: "AI Runtime", required: true, optionIds: byCategory("ai", "ai_service") },
        {
          id: "database",
          label: "Database",
          required: false,
          optionIds: byCategory("database", "ai_service"),
        },
      ],
    },
    {
      id: "full_stack",
      name: "Full-Stack Application",
      description: "Projects requiring both frontend and backend.",
      examples: ["E-commerce", "SaaS platforms", "Business management systems"],
      factories: [
        "Frontend Factory",
        "Backend Factory",
        "Database Factory",
        "API Contract Factory",
      ],
      slots: [
        {
          id: "frontend",
          label: "Frontend",
          required: true,
          optionIds: byCategory("frontend", "full_stack"),
        },
        {
          id: "backend",
          label: "Backend",
          required: true,
          optionIds: byCategory("backend", "full_stack"),
        },
        {
          id: "database",
          label: "Database",
          required: true,
          optionIds: byCategory("database", "full_stack"),
        },
        {
          id: "apiContract",
          label: "API Contract",
          required: false,
          optionIds: byCategory("contract", "full_stack"),
        },
        { id: "ai", label: "AI", required: false, optionIds: byCategory("ai", "full_stack") },
      ],
    },
    {
      id: "custom",
      name: "Other / Custom",
      description: "Requirements that do not fit the predefined categories.",
      examples: ["Tooling", "Scripts", "Experimental systems"],
      factories: ["Planning Factory"],
      slots: [
        { id: "technology", label: "Technology", required: false, optionIds: ["custom_auto"] },
      ],
    },
  ],
};

/**
 * DEMO classification only. The real Factory performs classification; this
 * fixture exists so the workflow is testable without a Control Plane and never
 * returns a confidence value, because a fabricated score would be a lie.
 */
export function demoClassify(requirement: string): FactoryClassification {
  const r = requirement.toLowerCase();
  const pick = (): string => {
    if (/(mobile|android|ios|app for phone|تطبيق)/.test(r)) return "mobile_application";
    if (/(rest api|graphql|endpoint|microservice|backend only|api for)/.test(r)) return "backend_api";
    if (/(ai |llm|rag|machine learning|model|generat(e|es|ing) (arabic|text|stories))/.test(r))
      return "ai_service";
    if (/(landing page|portfolio|corporate site|blog|documentation site|website)/.test(r))
      return "website";
    if (/(e-?commerce|platform|accounts|orders|saas|dashboard with|full ?stack)/.test(r))
      return "full_stack";
    if (/(dashboard|portal|web app|admin)/.test(r)) return "web_application";
    return "full_stack";
  };
  const projectTypeId = pick();
  const type = demoCapabilityCatalog.projectTypes.find((p) => p.id === projectTypeId)!;
  const recommended: Record<string, string> = {};
  for (const slot of type.slots) {
    const first = slot.optionIds[0];
    if (first) recommended[slot.id] = first;
  }
  return {
    projectTypeId,
    confidence: null,
    recommended,
    factories: type.factories,
    rationale: "Development fixture classification — not produced by the Factory.",
  };
}
