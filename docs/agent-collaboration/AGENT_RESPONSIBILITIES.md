# AGENT_RESPONSIBILITIES.md — Roles, Ownership & Coordination Rules

> **Document Status:** `APPROVED` (Awaiting Human Development Team Approval)  
> **Last Updated:** 2026-12-20

---

## 1. Governance Hierarchy

1. **Human Development Team (Final Authority):** Retains absolute decision authority over scope, architecture, database migrations, dependencies, destructive operations, model selection, external publishing, branch merging, and final acceptance. Neither agent may override a human decision or infer approval from the other agent.
2. **Google Antigravity (Architecture, Planning & Verification Agent):** Owns repository/architecture auditing, planning, scope alignment, architecture documentation, UX/UI & frontend implementation, browser verification, architecture compliance review, acceptance testing, and reviewing Codex work.
3. **OpenAI Codex (Implementation & Engineering Agent):** Owns independent technical audits, backend implementation, AI service & training/dataset pipeline engineering, database schema/migrations (with human gate), refactoring, bug fixing, automated/regression testing, security review, and reviewing Antigravity work.

---

## 2. Agent Responsibility Matrix (RACI)

Legend: **R** = Responsible (Primary Write Owner) | **A** = Accountable (Final Approval Authority) | **C** = Consulted / Reviewing Agent (Read-Only Review) | **I** = Informed

| Workstream / Activity | Antigravity | Codex | Human Dev Team |
|---|:---:|:---:|:---:|
| Repository & Architecture Audit (Read-Only) | **R** | **R** (Independent) | **A** |
| Scope Rebaseline & Requirements Analysis | **R** | **C** | **A** |
| Implementation Planning & Master Plan | **R** | **C** | **A** |
| Shared Architecture & Collaboration Docs (`docs/agent-collaboration/`, `SYSTEM.md`) | **R** | **C** | **A** |
| UX/UI Design & Frontend Implementation (`apps/frontend/`) | **R** | **C** (Review) | **A** |
| Browser-Based Verification & Acceptance Testing | **R** | **I** | **A** |
| Backend Implementation (`apps/backend/src/`) | **C** (Review) | **R** | **A** |
| AI Service Implementation (`services/ai-service/`) | **C** (Review) | **R** | **A** |
| Training & Dataset Pipelines (`infra/colab/`, `data/authentic/scripts/`, training/export services) | **C** (Review) | **R** | **A** |
| Database Schema & Additive Migrations (`apps/backend/prisma/`) | **C** (Arch Review) | **R** (After Gate G2) | **A** |
| Automated Backend / AI / Regression Testing & Bug Fixing | **C** | **R** | **A** |
| Security & Privacy Code Review | **C** | **R** | **A** |
| Architecture Compliance Review of Codex PRs | **R** | **I** | **A** |
| Engineering & Security Review of Antigravity PRs | **I** | **R** | **A** |
| Dependency Changes, Model Selection, GPU/Paid Runs | **C** | **C** | **A** (Mandatory Gate) |
| Git Commits, Pushes, Branch Merges & Releases | **C** (Propose only) | **C** (Propose only) | **A** (Explicit Auth) |

> **Overlap Policy:** Responsibilities may overlap during **read-only audits, analysis, and cross-agent reviews**. **Write ownership must remain strictly exclusive** for every active task on `TASK_BOARD.md`.

---

## 3. Mandatory Agent Startup Procedure (Every Task)

Before proposing plans or modifying any file, **both Antigravity and Codex MUST execute all 13 steps**:

1. Read `AGENTS.md`.
2. Read `docs/agent-collaboration/PROJECT_CONTEXT.md`.
3. Read `docs/agent-collaboration/TARGET_SCOPE.md`.
4. Read `docs/agent-collaboration/ARCHITECTURE_BASELINE.md`.
5. Read `docs/agent-collaboration/MASTER_PLAN.md`.
6. Read `docs/agent-collaboration/TASK_BOARD.md`.
7. Read `docs/agent-collaboration/DECISION_LOG.md`.
8. Read the latest entry in `docs/agent-collaboration/HANDOFF.md`.
9. Read `docs/agent-collaboration/APPROVAL_GATES.md`.
10. Inspect `git status` and the current branch.
11. Verify the latest approved commit.
12. Confirm task ownership and `Allowed file paths` on `TASK_BOARD.md`.
13. Identify conflicting or uncommitted changes.

**Stop Condition:** If required context is missing, inconsistent, or outdated — or if uncommitted/conflicting changes exist — **STOP immediately and report to the Human Development Team**.

---

## 4. Task Ownership & Exclusive Write Protocol

1. Every active implementation task MUST have an entry in `TASK_BOARD.md` containing all 16 required fields (Task ID, Task title, Objective, Assigned agent, Reviewing agent, Priority, Dependencies, Approved scope, Allowed file paths, Prohibited file paths, Acceptance criteria, Required tests, Current status, Related Git branch, Related commit, Human approval status).
2. **Exclusive Write Ownership:** Only the `Assigned agent` may modify implementation files listed in `Allowed file paths` while the task is `IN_PROGRESS` or `CHANGES_REQUESTED`.
3. **No Silent Rewrites:** The `Reviewing agent` MUST NOT silently edit or rewrite implementation files owned by the `Assigned agent`. All defects, suggestions, and blockers MUST be logged in `REVIEW_LOG.md` and returned to the `Assigned agent` unless the Human Development Team explicitly transfers task ownership on `TASK_BOARD.md`.
4. **Shared File Coordination:** If an active task discovers a needed change in a file outside its `Allowed file paths` or owned by another active task, the agent MUST stop, mark the task `BLOCKED`, and request coordination/approval from the Human Development Team.
5. **Cross-Layer Contract Changes:** API DTO or schema changes affecting both NestJS/FastAPI and Next.js must be sequenced via explicit task dependencies (`Dependencies` field) and validated against `context/04-API-CONTRACT.md` before parallel UI/backend edits begin.

---

## 5. Git Isolation & Worktree Protocol

### 5.1 Proposed Branch Hierarchy (Pending Human Approval — `DEC-COL-002`)
- **Protected Mainline:** `main` (NEVER modify directly by any agent).
- **Recommended Integration Branch:** `refactor/datahub-experimentation-rebaseline`
- **Recommended Task Branches:**
  - Codex tasks: `agent/codex/DH-TASK-ID-short-description` (e.g., `agent/codex/DH-003-training-contract-hardening`)
  - Antigravity tasks: `agent/antigravity/DH-TASK-ID-short-description` (e.g., `agent/antigravity/DH-006-showcase-ui-polish`)

### 5.2 Git Worktree Isolation (Required for Concurrent Work)
To prevent both agents from mutating the same working directory concurrently, create dedicated sibling worktrees once the integration branch is approved:

```powershell
# Example (EXECUTE ONLY AFTER HUMAN APPROVAL OF BRANCH STRATEGY)
# Main repo stays clean on integration branch or human checkout:
# D:\workspaces\interviewx-datahub

# Isolated worktree for Codex active task:
git worktree add ..\interviewx-datahub-codex -b agent/codex/DH-001-baseline-audit refactor/datahub-experimentation-rebaseline

# Isolated worktree for Antigravity active task:
git worktree add ..\interviewx-datahub-antigravity -b agent/antigravity/DH-002-doc-reconciliation refactor/datahub-experimentation-rebaseline
```

### 5.3 Hard Git Prohibitions
- Do NOT allow both agents to edit the same working tree concurrently.
- Do NOT modify the same source files concurrently across branches.
- Do NOT automatically merge task branches into integration or `main`.
- Do NOT force-push (`git push --force` / `--force-with-lease`).
- Do NOT `git reset --hard`, `git checkout --`, or overwrite another agent's work.
- Do NOT modify `main` directly.
- Do NOT run `git commit` or `git push` without explicit human authorization.
- When cleaning up merged worktrees, wait for explicit human confirmation (`git worktree remove ...`).
