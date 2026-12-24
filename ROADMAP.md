# Krikbuzz delivery roadmap

## Goal and current position

The target is **35–40 meaningful commits**, with each milestone committed and pushed separately. Git records commits, not the number of push operations, so the push count must be tracked manually.

At the last status check, `main` and `origin/main` were aligned at `9c4363a` and contained 5 commits. This roadmap proposes 34 further milestones, for a target of about **39 total commits** if each milestone produces a real, tested change and is pushed separately.

Already committed:

- Ignoring generated TypeScript build-cache files.
- Cricket scoring and grounded match-answer foundations, with 18 focused tests passing.

The application worktree also contains a large set of untracked API and web files and a modified API lockfile. Those are not included by this roadmap automatically. Do not use `git add .` or `git add -A` for milestone pushes.

## Milestones

Each milestone is a candidate for one focused commit and one push. Review the current code first; if the requirement is already implemented, verify it and skip the commit rather than creating an empty or duplicate change.

| # | Milestone | Completion check |
|---:|---|---|
| 01 | Resolve MongoDB driver advisories | Use a compatible patched driver/Mongoose version; API tests, build, and dependency audit pass. Avoid a blind major upgrade. |
| 02 | Add continuous integration | A clean install, API tests, and API/web production builds run on pull requests. |
| 03 | Add static quality checks | API and web type-check/lint commands are reproducible and pass in CI. |
| 04 | Document environment and secret handling | Required/optional variables, local setup, and safe logging expectations are clear; no credentials are committed. |
| 05 | Harden authentication input validation | Signup/login malformed and boundary inputs return stable errors; focused tests pass. |
| 06 | Protect authentication from abuse | Login/signup throttles have explicit limits, reset behavior, and tests. |
| 07 | Verify Google sign-in failures | Valid, invalid, expired, and misconfigured token cases are covered without live credentials. |
| 08 | Enforce authorization and ownership | Fans cannot perform admin actions, and private user data cannot be accessed across accounts. |
| 09 | Verify session lifecycle | Expired tokens, restoration, and logout are handled consistently in API and UI tests. |
| 10 | Check memory/Mongo store parity | Shared contract tests cover ordering, uniqueness, and error behavior for both adapters. |
| 11 | Harden MongoDB initialization | Index creation, duplicate records, and repeated startup have tested behavior. |
| 12 | Document backup and recovery | Mongo backup/restore steps are documented and verified against the Compose setup. |
| 13 | Separate liveness and readiness | Health endpoints distinguish a running process from unavailable required dependencies. |
| 14 | Cover remaining cricket edge cases | Run-outs, chase completion, extras, innings boundaries, and sequence behavior have focused tests. |
| 15 | Verify simulator controls | Pause/resume/speed/reset and innings transitions behave deterministically under tests. |
| 16 | Harden live-feed parsing and quota limits | Partial/malformed provider records, fallback, and quota boundaries are fixture-tested. |
| 17 | Complete REST contract and error coverage | Documented routes have tests for success, validation, authorization, and dependency failures. |
| 18 | Prove prediction settlement idempotency | Retries and repeated settlement never score the same prediction more than once. |
| 19 | Harden chat moderation | Rejected content is not persisted or broadcast; limiter and provider-failure behavior are tested. |
| 20 | Strengthen grounded match answers | Unsupported questions and unsupported numeric claims are refused by focused adversarial tests. |
| 21 | Bound AI latency and cost | Throttling, cache, timeouts, queue limits, and provider fallback have verified bounds. |
| 22 | Validate WebSocket connection lifecycle | Malformed connections are rejected and sockets are cleaned up correctly. |
| 23 | Prove replay ordering | Reconnect cursors produce ordered replay without missing or duplicated deliveries. |
| 24 | Protect broadcasts from slow clients | Buffering or disconnect behavior is bounded and one slow client cannot stall others. |
| 25 | Test multi-node recovery | Redis interruption, lock contention, and replica restart do not duplicate ingestion. |
| 26 | Improve frontend loading and error states | Home/live/match views handle loading, empty, offline, and API-error states with recovery actions. |
| 27 | Improve accessibility | Keyboard navigation, focus, labels, and reduced-motion behavior work on core flows. |
| 28 | Verify frontend account transitions | Login, reload restoration, expiration, and logout do not leave stale authenticated UI. |
| 29 | Verify realtime UI reconnection | Offline/reconnect/replay/reset does not duplicate scoreboard or commentary updates. |
| 30 | Validate offline PWA behavior | Service-worker updates, cached shell, and stale snapshots behave predictably offline. |
| 31 | Make wicket alerts consent-based | Notification prompts are contextual; denied or unsupported permissions fail gracefully. |
| 32 | Check chart usability on mobile | Charts remain readable at narrow widths and provide accessible summaries. |
| 33 | Verify themes and preference persistence | Theme contrast and persistence work on first load and after reload without flashes. |
| 34 | Complete release readiness | Compose/Nginx health checks, a bounded end-to-end smoke test, operational signals, and rollback steps are verified. |

## Push workflow

For each milestone, stage only its reviewed files, inspect the staged list, run the focused check, then commit and push:

```powershell
git add <only-files-for-this-milestone>
git diff --cached --name-only
# Run the milestone's focused test/build checks.
git commit -m "<type>: <specific milestone>"
git push origin main
```

If the staged list contains anything outside the milestone, stop and unstage the unrelated paths before committing. Do not push merely to increase the count; skip milestones that need no actual code or documentation change.
