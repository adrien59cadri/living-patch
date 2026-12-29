---
name: task-delivery
description: Use when selecting, claiming or delivering a LivingPatch task from docs/tasks.md. Direct requests outside that queue do not require a task claim.
---

# Deliver a queued task

Use the [task list](../../../docs/tasks.md) as the authority for eligibility, status changes, branches and draft PRs. Check the latest main, local changes and open PRs for an existing claim before editing. Respect the user's explicit choice of task. If the queue is stale, report the conflicting claim and avoid duplicating work. Follow its rules for working without the player: questions go in the pull request, and `npm run notes` brings the answers.

Read the selected task's acceptance criteria and relevant shared skill. Keep unrelated edits out of the branch. Check the files marked as active elsewhere before changing shared code.

Before delivery, compare the diff against the base. Follow [repository checks](../../../CLAUDE.md). In the PR link the task and summarize observable behavior, verification for each acceptance criterion, unresolved gaps and any save or data compatibility risks. Keep the task status and PR number consistent with the queue instructions.
