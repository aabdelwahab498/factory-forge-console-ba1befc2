# Factory Console

Universal AI Software Factory — Factory Control Console

Build a production-grade web application called Universal AI Software Factory Console.

This is NOT a marketing website and NOT a static dashboard mockup.

It is the human-facing control interface for an existing AI Software Factory backend/runtime. The frontend must be designed as a serious developer/engineering SaaS console that allows users to understand, control, monitor, and eventually operate the Factory.

1. PRODUCT IDENTITY

Product name:

Universal AI Software Factory

Console name:

Factory Console

Core idea:

Turn complex AI-powered software engineering workflows into a simple visual control plane.

The user should be able to describe what they want to build, launch a Factory workflow, monitor the execution pipeline, inspect generated artifacts, review quality gates, and manage projects without needing to understand the internal multi-agent architecture.

The UI should communicate:

Engineering

AI automation

Reliability

Production readiness

Observability

Quality

Control

Transparency

Avoid childish AI aesthetics, generic SaaS templates, excessive gradients, or "AI magic" visual clichés.

The product should feel closer to:

GitHub

Linear

Vercel

Railway

modern DevOps control planes

than to a generic AI chatbot.

2. CRITICAL ARCHITECTURE RULE

The Factory backend already exists outside this frontend.

The frontend is ONLY the presentation/control layer.

Do NOT move Factory logic into the frontend.

Do NOT implement:

code generation engines

agent orchestration

validators

quality gates

Git management

workspace management

AI provider logic

database engines

inside React.

The architecture must remain:

┌─────────────────────────────────────────────┐
│             FACTORY CONSOLE                 │
│              React / Vite                   │
│                                             │
│ Dashboard                                   │
│ Projects                                    │
│ Generation                                  │
│ Executions                                  │
│ Artifacts                                   │
│ Quality                                     │
│ Settings                                    │
└─────────────────────┬───────────────────────┘
                      │
                REST / HTTP API
                      │
┌─────────────────────▼───────────────────────┐
│       UNIVERSAL AI SOFTWARE FACTORY         │
│                                             │
│ Control Plane                               │
│ Runtime                                     │
│ Agents                                      │
│ Generation Engine                           │
│ Quality Engine                              │
│ Engineering OS                              │
│ Workspace Manager                           │
│ Git Isolation                               │
└─────────────────────────────────────────────┘


The backend is the source of truth.

3. TECHNOLOGY

Use:

React

TypeScript

Vite

Tailwind CSS

shadcn/ui

React Router

TanStack Query

Zod where appropriate

Lucide icons

Use strict TypeScript.

Avoid unnecessary dependencies.

Keep the application modular and scalable.

Use a clean feature-based structure.

Suggested structure:

src/
├── app/
├── components/
├── features/
│   ├── dashboard/
│   ├── projects/
│   ├── generation/
│   ├── executions/
│   ├── artifacts/
│   ├── quality/
│   └── settings/
├── api/
├── hooks/
├── lib/
├── types/
└── routes/


4. VISUAL DIRECTION

Create a premium dark-first engineering interface.

Primary visual characteristics:

dark graphite/charcoal background

high contrast typography

subtle borders

restrained use of accent color

compact information density

clean cards

professional tables

clear status indicators

minimal shadows

subtle animations

excellent spacing

responsive layout

Use a restrained accent color for active states and important actions.

Do NOT use excessive gradients.

Do NOT use huge hero sections.

Do NOT make the interface look like a landing page.

The application should immediately feel like an operational engineering console.

5. GLOBAL APPLICATION SHELL

Create a persistent application shell.

Left Sidebar

Navigation:

Factory Console

Overview

WORKSPACE
  Projects
  Generation
  Executions
  Artifacts

QUALITY
  Quality Gates
  Validation

SYSTEM
  Agents
  Workflows
  Settings


At the bottom:

Factory Status
● Operational

Version
1.0.0


Sidebar should be collapsible.

6. TOP BAR

Create a compact top navigation bar.

Include:

current page title

breadcrumb where useful

global search

notifications/activity

Factory health indicator

user/profile menu

Example:

Projects                         🔍    ● Factory Operational    ◉


7. DASHBOARD

Create the primary Factory Overview page.

Route:

/


The dashboard must answer four questions immediately:

Is the Factory healthy?

What projects exist?

What is currently running?

Are generated artifacts passing quality gates?

Create KPI cards:

Factory Status
Operational

Active Projects
12

Running Executions
3

Successful Generations
48

Quality Gate
98.4% Pass


Add:

Recent Executions

Table:

Project
Workflow
Status
Duration
Quality
Started


Statuses:

Queued

Running

Validating

Passed

Failed

Cancelled

Execution Activity

Show a compact timeline/activity feed.

Quality Overview

Show:

Passed

Failed

Warnings

Validation rate

Factory Health

Show:

Runtime

API

Generation Engine

Quality Engine

Workspace Manager

Each with:

● Operational


8. PROJECTS

Route:

/projects


Create a project management interface.

Support:

search

filtering

sorting

grid/list toggle

Each project should show:

Project Name
Description
Technology
Last Execution
Status
Quality
Updated


Example card:

API Test Proj

FastAPI · Python

● Generated

Quality Gate
PASS

Last execution
2 minutes ago

[Open Project]


Do NOT hardcode this project as a real backend project.

Use it only as development/example data until the real API is connected.

9. CREATE PROJECT / GENERATION

Route:

/generation


This is one of the most important screens.

Create a clean guided workflow.

Headline:

What do you want to build?


Large requirement editor:

Describe your product, feature, or software requirement...


Then configuration:

Technology
[ Auto ]

Architecture
[ Auto ]

Database
[ Auto ]

AI Provider
[ Auto ]

Quality Level
[ Production ]


Primary CTA:

Generate Project


The user should NOT need to select individual agents.

The Factory decides the internal execution graph.

10. GENERATION PIPELINE

When generation starts, show a visual execution pipeline.

Example:

Requirements
     ↓
Architecture
     ↓
Agent Planning
     ↓
Code Generation
     ↓
Testing
     ↓
Validation
     ↓
Quality Gate
     ↓
Artifact Delivery


Each step should have states:

○ Pending
◉ Running
✓ Completed
! Warning
× Failed


Animate transitions subtly.

Do not create fake progress that pretends to represent backend activity.

When the backend API is not connected, explicitly use a clearly marked development/demo state.

11. EXECUTIONS

Route:

/executions


Create a professional execution history table.

Columns:

Execution
Project
Workflow
Status
Started
Duration
Quality


Clicking an execution opens:

/executions/:id


Execution detail page:

Overview

execution ID

project

workflow

started

duration

status

Pipeline

Visual execution graph.

Logs

Monospace log viewer.

Artifacts

Generated files and reports.

Quality

Validation results.

Errors

Structured failure information.

12. QUALITY CENTER

Route:

/quality


Make Quality Gate a first-class feature.

Display:

QUALITY GATE

Architecture       ✓ PASS
Code Validation    ✓ PASS
Security           ✓ PASS
Tests              ✓ PASS
Contracts          ✓ PASS
Generation         ✓ PASS

────────────────────────

OVERALL
PASS


Use expandable validation categories.

Each check should show:

status

message

timestamp

evidence when available

Never display a fake PASS for an unknown backend result.

Unknown state must be:

NOT AVAILABLE


13. ARTIFACTS

Route:

/artifacts


Create an artifact browser.

Artifact types:

Source Code

Architecture

Documentation

Tests

Reports

Configuration

Build Artifacts

Show:

Artifact
Type
Project
Created
Size
Status


Allow opening artifact details.

14. AGENTS

Route:

/agents


Create an observability-oriented agent page.

Show:

Agent
Role
Capability
Status
Current Task
Last Activity


Example:

Backend Engineer

Code Generation

● Ready

Current Task:
—

Last activity:
2 minutes ago


Do NOT create fake agent execution logic.

This page is for visibility/control over the existing Factory backend.

15. WORKFLOWS

Route:

/workflows


Display available Factory workflows.

Each workflow:

Workflow Name
Version
Description
Status
Last Run


Example:

Feature Development

v1.0

Requirements → Architecture → Code → QA → Quality Gate


16. SETTINGS

Route:

/settings


Create sections:

Factory

Factory version

Environment

Runtime status

API

Backend URL

Connection status

Execution

default timeout

retry policy

default quality level

Appearance

theme

density

Do not expose secrets directly in the frontend.

Never place API keys or credentials in source code.

17. API ARCHITECTURE

Create a dedicated API layer.

Example:

src/api/
├── client.ts
├── factory.ts
├── projects.ts
├── executions.ts
├── artifacts.ts
├── quality.ts
└── agents.ts


Use TanStack Query for server state.

Do NOT put fetch calls directly inside UI components.

Create typed API models.

Use environment configuration for the backend URL.

Example:

VITE_FACTORY_API_URL


Never hardcode production credentials.

18. API-FIRST DEVELOPMENT RULE

Before inventing endpoints, inspect the existing backend contract if available.

The frontend must consume real Factory API contracts.

If the backend endpoints are not yet available to the frontend:

build the UI

define typed API interfaces

create a clean API adapter layer

use explicitly labeled development fixtures only where necessary

make it easy to replace fixtures with real endpoints

Do NOT silently invent a fake backend architecture.

Do NOT create fake API success responses that look like real Factory executions.

19. STATE MODEL

Use explicit states.

For example:

idle
loading
running
success
warning
error
unknown


Never assume success.

Unknown backend information should be displayed honestly.

20. RESPONSIVENESS

Desktop-first because this is an engineering console.

Also support:

laptop

tablet

mobile

On mobile:

sidebar becomes drawer

tables become cards where necessary

execution pipeline remains readable

important actions remain accessible

21. ACCESSIBILITY

Implement:

semantic HTML

keyboard navigation

visible focus states

accessible buttons

proper labels

sufficient contrast

ARIA where needed

22. ERROR HANDLING

Create professional error states.

Examples:

Factory unavailable

The Factory Control Plane could not be reached.

[Retry Connection]


and:

Execution failed

The Factory returned an execution error.

[View Details]


Never show raw stack traces to normal users.

23. LOADING STATES

Use skeleton loaders.

Avoid spinners everywhere.

For long-running Factory operations use:

pipeline state

progress status

elapsed time

activity log

24. DEMO / DEVELOPMENT MODE

Until the real Factory API is connected, clearly separate:

DEMO DATA


from:

LIVE FACTORY


Never make demo data appear to be real production data.

Create a small mock adapter behind the API layer if necessary.

The mock adapter must be replaceable without rewriting UI components.

25. DESIGN LANGUAGE

Use reusable components:

StatusBadge
MetricCard
ProjectCard
ExecutionTable
ExecutionPipeline
QualityGate
ArtifactList
HealthIndicator
EmptyState
ErrorState
Skeleton
CommandButton


Avoid duplicated UI logic.

26. IMPORTANT PRODUCT PRINCIPLE

The Factory should feel complex internally but extremely simple externally.

The user should think:

"I describe what I want."
        ↓
"The Factory plans it."
        ↓
"The Factory builds it."
        ↓
"The Factory tests it."
        ↓
"The Factory proves its quality."
        ↓
"I receive the result."


The complexity belongs inside the Factory.

The Console exposes only the information and controls humans actually need.

27. FIRST IMPLEMENTATION SCOPE

For the first implementation, build these pages completely:

Dashboard

Projects

Generation

Execution Detail

Quality Center

Artifacts

Agents

Settings

Do NOT attempt every advanced feature immediately.

Prioritize:

Application shell

Visual design system

Dashboard

Project navigation

Generation flow

Execution visualization

Quality Gate

API abstraction

28. DO NOT DO THESE THINGS

Do NOT:

rebuild the backend

create a second database

move Factory business logic into React

use Supabase unless explicitly required by the existing backend architecture

invent production API responses

expose secrets

create fake Git repositories

create fake Quality Gate results

hardcode credentials

create a generic chatbot interface

create a marketing landing page instead of the console

overuse gradients

overuse animations

make the interface dependent on mock data

29. SUCCESS CRITERIA

The first version is successful when:

the application looks like a serious engineering control plane

navigation is coherent

the dashboard communicates Factory health clearly

projects are easy to understand

generation is simple for non-expert users

execution state is visually understandable

Quality Gate is highly visible

API integration is isolated behind typed services

demo data is clearly separated from live data

no backend logic is duplicated in the frontend

the codebase is modular and maintainable

the design can scale into a full Factory SaaS platform

Start by implementing the application shell, design system, routing, Dashboard, Projects, Generation, Execution Detail, Quality Center, Artifacts, Agents, and Settings.

Do not stop at a static visual mockup. Build the frontend architecture so it is ready to connect directly to the existing Universal AI Software Factory API.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/dc9205ac-eb5a-4a82-9abd-d9ea9d0ce80a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
