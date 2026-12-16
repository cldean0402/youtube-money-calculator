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
- 2026-12-16 · route-1 jtbd-e2e (estimate, yt-earnings-estimator) vs the frozen acceptance patch: with the owner's YouTube Data API key unbound (prd §7 owner list) the backend contract freezes 503 and the prd patch makes the link sample expect the degraded error state, bu — why: strategy.md:691 prescribes reporting the platform problem on recurrence instead of another code fix; the only real fix is the owner binding the key (prd.md §7, owner list); interim repair bundles real public stats for the spec sample video (from run_ff365ff4-7bc)
- 2026-12-15 · QA keeps finding: route-1:jtbd-e2e-failed:estimate:yt-earnings-estimator:tool_primary_action_wait_failed:surface=present,state=idle,action=missing;visibility=visible:Waiting failed: 5000ms exceeded — fix: add data-jtbd-a — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_84a99e71-f98-infra-qa)

## Lessons
- 2026-12-15 · 首屏工具卡与页眉：工具卡必须 width:100%、max-width:760px、margin-inline:auto，内部子项 min-width:0、主按钮 flex-shrink:0；手机端页眉用套件抽屉组件，绝不允许 390px 横向滚动；分隔用色阶不用细线；select 要有 hover/focus/active 三态；结果入场用 rise/grow 动效并带 reduced-motion 回退——全部已写入 visual_ — why: 本站 2026-12-15 渲染实测：手机 390px 横向溢出 34px、页眉叠字且手机无导航入口、3 条 hairline 告警、两个 select 无 hover 态、结果无入场动效；上轮还有工具卡塌成 50px 竖条的教训。 (from run_298dee22-af1-design)
- 2026-12-15 · A stale remote ref on an old run's shipsite/<run> branch cannot be cleared (git push --delete, github_api DELETE and force PATCH are all refused as non-fast-forward on task branches) — but it never blocks a later run: ea — why: Run 1e123de9's branch sat at stray commit 6fd18c8 blocking that run's checks; every clearing attempt was refused by platform tooling; run 36dda19e's check passed on its own branch at d0baf75 without touching it. (from run_36dda19e-ef5)
- 2026-12-14 · 首页首屏草稿里，工具卡若只靠内容撑宽会被布局套件收成约 50px 的竖条，主按钮落到首屏之外。 — why: 本站首次渲染实测：按钮在 1440×900 下排到 2590px、手机上 2572px。修正已写进契约：工具卡占满首屏容器、最宽 720px 居中，内部子项 min-width: 0。下次建首页先量主按钮在首屏内，再改别的。 (from run_9cfb64e2-35e-design)
