# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-12-15 · Never push manually to the round's shipsite/<run> branch (not even a helpful "fix" commit): run_build_check always parents its checked commit on the run's version commit, so any manual push onto that branch makes every l — why: Run 1e123de9: a manual push of 6fd18c8 in turn 1 blocked checks bc2–bc28+ ("tip of your current branch is behind"); verified bc28's parent is 1267d72 while remote tip was 6fd18c8; github_api DELETE/PATCH on the ref refused as non-fast-forward. (from run_1e123de9-43f)

## Product decisions
- 2026-12-15 · Maker chose build: No source change is needed — all fixes (EarningsTool runLookup, backend/video-stats.mjs secret name, 404 header contrast, /contact #what-to-write anchor) are ve — why: The build-check failure is not a product defect: the full shipsite-check passes on the working copy and every fix is committed. The failure is purely git plumbing — a stray manual push (turn 1) left the remote task branch at 6fd18c8, a desc (from run_1e123de9-43f)

## Open issues
_(none yet)_

## Lessons
- 2026-12-15 · A stale remote ref on an old run's shipsite/<run> branch cannot be cleared (git push --delete, github_api DELETE and force PATCH are all refused as non-fast-forward on task branches) — but it never blocks a later run: ea — why: Run 1e123de9's branch sat at stray commit 6fd18c8 blocking that run's checks; every clearing attempt was refused by platform tooling; run 36dda19e's check passed on its own branch at d0baf75 without touching it. (from run_36dda19e-ef5)
- 2026-12-14 · 首页首屏草稿里，工具卡若只靠内容撑宽会被布局套件收成约 50px 的竖条，主按钮落到首屏之外。 — why: 本站首次渲染实测：按钮在 1440×900 下排到 2590px、手机上 2572px。修正已写进契约：工具卡占满首屏容器、最宽 720px 居中，内部子项 min-width: 0。下次建首页先量主按钮在首屏内，再改别的。 (from run_9cfb64e2-35e-design)
