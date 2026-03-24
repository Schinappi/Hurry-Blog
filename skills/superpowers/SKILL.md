---
name: superpowers
description: "An agentic software development workflow framework. Use when building features, planning implementations, debugging issues, or writing code. Provides structured workflows: brainstorming (design before code), writing-plans (implementation plans), test-driven-development (TDD), systematic-debugging, code review, and Git worktree management. Activates when user mentions coding, programming, building features, debugging, or software development tasks. Contains 14 reference skills from theobra/superpowers library."
---

# Superpowers

A comprehensive software development methodology for AI agents, containing 14 workflow skills. Apply these workflows when working on software development tasks.

## Core Workflow

### 1. Brainstorming (Design First)
**Trigger:** Before any coding, feature building, or implementation work.

Key principles:
- Explore project context first (files, docs, recent commits)
- Ask clarifying questions **one at a time**
- Propose 2-3 approaches with trade-offs
- Present design in digestible sections
- Write design doc to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`
- Get user approval before proceeding

**Reference:** `references/skills/brainstorming.md`

### 2. Writing Plans (Implementation Roadmap)
**Trigger:** After design is approved, before writing code.

Key principles:
- Break work into bite-sized tasks (2-5 minutes each)
- Each task has exact file paths, code, and verification steps
- Follow TDD: write failing test → implement → verify → commit
- Use checkbox syntax for tracking

**Reference:** `references/skills/writing-plans.md`

### 3. Test-Driven Development (TDD)
**Trigger:** During implementation.

RED-GREEN-REFACTOR cycle:
1. Write failing test
2. Watch it fail
3. Write minimal code to pass
4. Watch it pass
5. Refactor
6. Commit

**Reference:** `references/skills/test-driven-development.md`

### 4. Systematic Debugging
**Trigger:** When investigating bugs or issues.

4-phase process:
1. Gather symptoms and context
2. Form hypotheses
3. Test systematically
4. Verify and document fix

**Reference:** `references/skills/systematic-debugging.md`

## Supporting Skills

| Skill | When to Use | Reference |
|-------|-------------|-----------|
| `subagent-driven-development` | Dispatch subagents for parallel task execution | `references/skills/subagent-driven-development.md` |
| `executing-plans` | Execute implementation plans step-by-step | `references/skills/executing-plans.md` |
| `dispatching-parallel-agents` | Run multiple agents concurrently | `references/skills/dispatching-parallel-agents.md` |
| `requesting-code-review` | Request review of code changes | `references/skills/requesting-code-review.md` |
| `receiving-code-review` | Respond to code review feedback | `references/skills/receiving-code-review.md` |
| `finishing-a-development-branch` | Wrap up a development branch | `references/skills/finishing-a-development-branch.md` |
| `using-git-worktrees` | Work on multiple branches in parallel | `references/skills/using-git-worktrees.md` |
| `verification-before-completion` | Verify fixes before declaring done | `references/skills/verification-before-completion.md` |
| `writing-skills` | Create new skills following best practices | `references/skills/writing-skills.md` |
| `using-superpowers` | Overview of the skills system | `references/skills/using-superpowers.md` |

## Key Anti-Patterns to Avoid

- **"Too simple for a design"** — Every project goes through brainstorming, even a single function utility
- **Writing code before a plan** — Always plan before implementing
- **Skipping tests** — TDD is mandatory, not optional
- **Implementation before understanding** — Explore context first

## Design Principles

- **YAGNI** (You Aren't Gonna Need It) — Remove unnecessary features ruthlessly
- **DRY** (Don't Repeat Yourself) — Each piece of knowledge has one authoritative location
- **Small, focused files** — Each file has one clear responsibility
- **Isolation and clarity** — Components communicate through well-defined interfaces
