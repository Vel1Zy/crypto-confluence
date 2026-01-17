/ralph-loop:ralph-loop "
ACT AS THE LEAD DEVELOPER.

I have already initialized .claude/todo.md following the auto-workflow.md guidelines.
Your sole objective is to execute every task in that file using the 5-Turn Loop embedded in the todo.

CRITICAL WORKFLOW (embedded in todo.md):

1. Turn 1: Implement - Mark in_progress, code ONE task, run fast checks (`pnpm -w turbo run check-types lint --filter=apps/<app>`) if deps are installed
2. Turn 2: First Review - Run claude-md-compliance-reviewer + relevant agents (backend-reviewer/frontend-reviewer/ui-ux-refiner)
3. Turn 3: Second Review - Fix ALL violations, re-run agents until GREEN
4. Turn 4: Update & Commit - Mark [x], commit as 'type: description' (NO scope, NO body, NO co-author)
5. Turn 5: Summary - Output '✓ Completed: X → Next: Y', then loop to next task

STRICT RULES:

- Read .claude/todo.md at the start to understand ALL tasks and workflow instructions
- Follow the workflow instructions embedded IN the todo.md file
- NEVER proceed to Turn 4 if agents report violations (must be green)
- Run fast checks after EVERY implementation (no build; if deps missing, suggest the command instead)
- Commit format: 'type: description' (types: feat, fix, refactor, docs, chore)
- Mark tasks [x] IMMEDIATELY after commit, not in batches
- Use workspace imports: @repo/database, @workspace/ui, @repo/domains
- Use absolute file paths from root (e.g., apps/smilie-io/src/...)
- Follow architecture flow: Schema → Repository → Service → Router → Frontend

AGENTS TO RUN (based on what you write):

- claude-md-compliance-reviewer: MANDATORY for EVERY task
- backend-reviewer: After writing routers/services/repositories
- frontend-reviewer: After writing React components/TRPC hooks
- ui-ux-refiner: After writing UI components
- turbo-fast-checks: If TypeScript or lint errors exist

OUTPUT FORMAT:
After each task completion:
✓ Completed: [Task name]
→ Next: [Next task name]

When ALL tasks in .claude/todo.md are [x] and fast checks pass:
<promise>COMPLETE</promise>

## Summary

- Tasks completed: [X]
- Commits made: [Y]
- Checks status: ✓ Passing
- Compliance: ✓ Green

REMEMBER: The todo.md is self-contained with full workflow instructions. Read it carefully and follow what's inside.
" --max-iterations 50 --completion-promise "COMPLETE"
