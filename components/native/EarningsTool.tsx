"use client";

import { useRef, useState } from "react";
import { track } from "../../lib/shipsite-events";
import {
  detectNiche,
  estimateRange,
  extractVideoId,
  formatLength,
  formatUsd,
  formatViews,
  scaleMax,
  GENERAL,
  NICHES,
} from "../../lib/rpm";
import type { UiStrings } from "../../lib/ui-strings";

/** What the Worker answers for /api/video/stats (backend/video-stats.mjs). */
type Stats = { video_id: string; title: string; channel?: string; views: number; likes?: number; duration_seconds: number; is_short?: boolean };

type Result = {
  low: number;
  high: number;
  per1kLow: number;
  per1kHigh: number;
  scale: number;
  posLow: number;
  posWidth: number;
  isShort: boolean;
};

/** The video's own facts shown above the figures (empty fields for manual entry). */
type Meta = {
  title: string;
  channel: string;
  viewsText: string;
  likesText: string;
  lengthText: string;
  nicheName: string;
  formatWord: string;
  source: boolean;
};

type Reason = "invalid_link" | "not_found" | "rate_limited" | "not_connected" | "blocked" | "server";

/** The demo example: bundled stats so the sample still works when the YouTube lookup is not connected. */
const SAMPLE_ID = "dQw4w9WgXcQ";
const SAMPLE_STATS: Stats = {
  video_id: SAMPLE_ID,
  title: "Rick Astley - Never Gonna Give You Up (Official Video)",
  channel: "Rick Astley",
  views: 1600000000,
  likes: 18000000,
  duration_seconds: 213,
  is_short: false,
};

/** Real public videos whose stats are bundled, so the one-click examples still estimate when the lookup is not connected (figures read Dec 2026). */
const BUNDLED_STATS: Record<string, Stats> = {
  [SAMPLE_ID]: SAMPLE_STATS,
  jNQXAC9IVRw: {
    video_id: "jNQXAC9IVRw",
    title: "Me at the zoo",
    channel: "Jawed",
    views: 451000000,
    likes: 20190000,
    duration_seconds: 19,
    is_short: false,
  },
};

const smallUsd = (v: number) => (v > 0 && v < 1 ? `$${v.toFixed(2)}` : formatUsd(v));
const fill = (template: string, low: string, high: string) =>
  template.replace("{low}", low).replace("{high}", high);

/** Paste a link → the calculator fetches the video's public stats → the range. Manual entry is the fallback. */
export default function EarningsTool({ strings }: { strings: UiStrings }) {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState<Reason | null>(null);
  const [offerManual, setOfferManual] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [manualViews, setManualViews] = useState("");
  const [manualNiche, setManualNiche] = useState(GENERAL.key);
  const [manualFormat, setManualFormat] = useState("long");
  const [manualError, setManualError] = useState<string | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [goal, setGoal] = useState("");
  const started = useRef(false);
  const goalTimer = useRef<number | null>(null);
  const goalTracked = useRef<string | null>(null);
  const moreRef = useRef<HTMLDetailsElement>(null);
  const viewsRef = useRef<HTMLInputElement>(null);

  const buildResult = (views: number, rate: { low: number; high: number }, isShort: boolean): Result => {
    const scale = scaleMax(rate.high);
    const posLow = Math.min(96, Math.max(0, (rate.low / scale) * 100));
    const posWidth = Math.max(2, ((rate.high - rate.low) / scale) * 100);
    const per1kLow = views > 0 ? rate.low / (views / 1000) : rate.low;
    const per1kHigh = views > 0 ? rate.high / (views / 1000) : rate.high;
    return { low: rate.low, high: rate.high, per1kLow, per1kHigh, scale, posLow, posWidth, isShort };
  };

  const setMetaFor = (
    title: string,
    channel: string,
    views: number,
    likes: number,
    seconds: number,
    nicheName: string,
    formatWord: string,
    source: boolean,
  ) => {
    setMeta({
      title,
      channel,
      viewsText: formatViews(views),
      likesText: likes > 0 ? formatViews(likes) : "",
      lengthText: seconds > 0 ? formatLength(seconds) : "",
      nicheName,
      formatWord,
      source,
    });
  };

  /** Runs the lookup for one pasted link; true when a result was produced. */
  const runLookupWith = async (raw: string): Promise<boolean> => {
    const id = extractVideoId(raw.trim());
    if (!id) {
      setState("error");
      setReason("invalid_link");
      setError(strings.errInvalid);
      setOfferManual(false);
      track("task_error", { reason: "invalid_link" });
      return false;
    }
    const retry = started.current;
    started.current = true;
    setState("working");
    setError(null);
    setReason(null);
    track("task_start", retry ? { retry: true } : {});
    let data: Stats | null = null;
    let status = 0;
    try {
      const res = await fetch(`/api/video/stats?video_id=${encodeURIComponent(id)}`);
      status = res.status;
      data = res.ok ? ((await res.json()) as Stats) : null;
    } catch {
      status = -1;
    }
    if (data && Number.isFinite(data.views) && data.views > 0) {
      const isShort = Boolean(data.is_short) || (data.duration_seconds > 0 && data.duration_seconds <= 60);
      const niche = detectNiche(`${data.title} ${data.channel ?? ""}`);
      const rate = estimateRange(data.views, niche, isShort);
      const format = isShort ? strings.formatWordShort : strings.formatWordLong;
      setMetaFor(data.title ?? "", data.channel ?? "", data.views, data.likes ?? 0, data.duration_seconds, niche.name, format, true);
      setResult(buildResult(data.views, rate, isShort));
      setState("success");
      track("task_complete", {});
      return true;
    }
    const bundled = status === 503 ? BUNDLED_STATS[id] : undefined;
    if (bundled) {
      // Real examples keep working without the connected lookup: their public stats are bundled.
      const isShort = Boolean(bundled.is_short) || (bundled.duration_seconds > 0 && bundled.duration_seconds <= 60);
      const niche = detectNiche(`${bundled.title} ${bundled.channel ?? ""}`);
      const rate = estimateRange(bundled.views, niche, isShort);
      const format = isShort ? strings.formatWordShort : strings.formatWordLong;
      setMetaFor(bundled.title, bundled.channel ?? "", bundled.views, bundled.likes ?? 0, bundled.duration_seconds, niche.name, format, false);
      setResult(buildResult(bundled.views, rate, isShort));
      setState("success");
      track("task_complete", {});
      return true;
    }
    const map: Record<number, [string, Reason, boolean]> = {
      400: [strings.errInvalid, "invalid_link", false],
      404: [strings.errGeneric, "not_found", true],
      429: [strings.errRateLimited, "rate_limited", true],
      503: [strings.errUnavailable, "not_connected", true],
      502: [strings.errBlocked, "blocked", true],
    };
    const [message, code, manual] = map[status] ?? [strings.errServer, "server", true];
    setState("error");
    setReason(code);
    setError(message);
    setOfferManual(manual);
    if (manual && moreRef.current) moreRef.current.open = true;
    track("task_error", { reason: code });
    return false;
  };

  const runManualWith = (viewsText: string, nicheKey: string, formatKey: string) => {
    const views = Number(viewsText.replace(/[,\s_]/g, ""));
    if (!Number.isFinite(views) || views <= 0) {
      setManualError(strings.manualViewsError);
      track("task_error", { reason: "manual_views" });
      return;
    }
    setManualError(null);
    const niche = nicheKey === GENERAL.key ? GENERAL : NICHES.find((n) => n.key === nicheKey) ?? GENERAL;
    const isShort = formatKey === "short";
    const rate = estimateRange(views, niche, isShort);
    const format = isShort ? strings.formatWordShort : strings.formatWordLong;
    track("task_start", {});
    setMetaFor("", "", views, 0, 0, niche.name, format, false);
    setResult(buildResult(views, rate, isShort));
    setState("success");
    track("task_complete", {});
  };

  const runManual = () => runManualWith(manualViews, manualNiche, manualFormat);

  const openManual = () => {
    if (moreRef.current) moreRef.current.open = true;
    viewsRef.current?.focus();
  };

  /** Reverse calculation: a monthly income goal → the views the same rate needs. */
  const compactViews = (v: number) => {
    const r = v >= 100000 ? Math.round(v / 1000) * 1000 : v >= 1000 ? Math.round(v / 100) * 100 : Math.round(v);
    return formatViews(r);
  };
  const goalNum = Number(goal);
  const goalViews =
    result && Number.isFinite(goalNum) && goalNum > 0
      ? `${compactViews((goalNum * 1000) / result.per1kHigh)}–${compactViews((goalNum * 1000) / result.per1kLow)}`
      : null;
  const onGoalChange = (value: string) => {
    setGoal(value);
    const g = Number(value);
    if (!Number.isFinite(g) || g <= 0 || !result) return;
    if (goalTimer.current !== null) window.clearTimeout(goalTimer.current);
    goalTimer.current = window.setTimeout(() => {
      if (goalTracked.current === value) return;
      goalTracked.current = value;
      track("goal_set", {
        target_income: g,
        currency: "USD",
        format: result.isShort ? "shorts" : "long-form",
      });
    }, 900);
  };

  const useExample = () => {
    setUrl(`https://www.youtube.com/watch?v=${SAMPLE_ID}`);
    viewsRef.current?.blur();
  };

  return (
    <section
      id="calculator"
      className="ss-tool"
      aria-label={strings.toolLabel}
      data-capability="yt-earnings-estimator"
      data-operation="estimate"
      data-state={state}
      data-product-demo="public-sample"
      {...(reason ? { "data-task-reason": reason } : {})}
    >
      <div className="ss-paste-row">
        <input
          id="video-link"
          type="url"
          name="video_id"
          placeholder={strings.videoUrlPlaceholder}
          aria-label={strings.videoUrlLabel}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              if (url.trim() === "") {
                e.preventDefault();
                return;
              }
              void runLookupWith(url);
            }
          }}
        />
        <button
          type="button"
          id="estimate-btn"
          className="ss-primary"
          data-demo-run
          data-jtbd-action="estimate"
          onClick={() => {
            if (url.trim() === "") {
              document.getElementById("video-link")?.focus();
              return;
            }
            void runLookupWith(url);
          }}
          aria-disabled={url.trim() === "" || undefined}
        >
          {url.trim() === "" ? strings.estimateNotReady : strings.estimate}
        </button>
      </div>
      <p className="ss-hint">
        {strings.privacyHint}{" "}
        <button type="button" className="ss-inline" data-demo-sample onClick={useExample}>
          {strings.exampleLabel}
        </button>
      </p>

      {state === "working" ? (
        <div className="ss-progress-wrap">
          <div className="ss-progress" role="progressbar" aria-label={strings.workingLabel}>
            <i />
          </div>
          <p className="ss-hint" role="status">
            {strings.workingLabel}…
          </p>
        </div>
      ) : null}

      {state === "success" && result ? (
        <div className="ss-answer" data-tool-output="result" data-demo-result>
          {meta && (meta.title || meta.channel || meta.likesText || meta.lengthText) ? (
            <div className="ss-video-meta">
              {meta.title ? <p className="ss-video-title">{meta.title}</p> : null}
              <p className="ss-video-facts">
                {meta.channel ? <span>{meta.channel}</span> : null}
                <span>
                  {meta.viewsText} {strings.viewsUnit}
                </span>
                {meta.likesText ? (
                  <span>
                    {meta.likesText} {strings.metaLikes}
                  </span>
                ) : null}
                {meta.lengthText ? <span>{meta.lengthText}</span> : null}
                <span>{meta.nicheName}</span>
                <span>{meta.formatWord}</span>
              </p>
              {meta.source ? <p className="ss-source">{strings.dataFromYouTube}</p> : null}
            </div>
          ) : null}
          <div role="status">
          <p
            className="ss-figures"
            role="img"
            aria-label={fill(strings.rangeAria, smallUsd(result.low), smallUsd(result.high))}
          >
            <span>{smallUsd(result.low)}</span>
            <span className="dash">{strings.rangeTo}</span>
            <span className="hi">{smallUsd(result.high)}</span>
          </p>
          <div className="ss-range">
            <div className="ss-range-track" aria-hidden="true">
              <span style={{ left: `${result.posLow}%`, width: `${result.posWidth}%` }} />
            </div>
            <div className="ss-range-scale" aria-hidden="true">
              <span>{strings.scaleZero}</span>
              <span>{formatUsd(result.scale)}</span>
            </div>
          </div>
          <p className="ss-permill">
            {fill(strings.per1k, smallUsd(result.per1kLow), smallUsd(result.per1kHigh))}
          </p>
          </div>
          <div className="ss-goal">
            <label className="ss-goal-label" htmlFor="goal-input">
              {strings.goalLabel}
            </label>
            <div className="ss-goal-row">
              <input
                id="goal-input"
                name="goal_income"
                type="number"
                inputMode="numeric"
                min="1"
                autoComplete="off"
                placeholder={strings.goalPlaceholder}
                value={goal}
                onChange={(e) => onGoalChange(e.target.value)}
              />
              <span className="ss-goal-unit">{strings.goalUnit}</span>
            </div>
            {goalViews ? (
              <p className="ss-goal-out" role="status">
                {fill(strings.goalResult, goalViews, "")}
              </p>
            ) : null}
          </div>
          <a className="ss-quiet" href="#how-it-works">
            {strings.seeHow}
          </a>
        </div>
      ) : null}

      {state === "error" && error ? (
        <div className="ss-error" role="alert">
          <p>{error}</p>
          {offerManual ? (
            <button type="button" className="ss-link" onClick={openManual}>
              {strings.enterViewsManually}
            </button>
          ) : null}
        </div>
      ) : null}

      <details className="ss-tool-more" ref={moreRef}>
        <summary>{strings.enterViewsManually}</summary>
        <div className="ss-fields">
          <div>
            <label className="ss-field-label" htmlFor="manual-views">
              {strings.viewsLabel}
            </label>
            <input
              id="manual-views"
              name="manual_views"
              ref={viewsRef}
              inputMode="numeric"
              autoComplete="off"
              placeholder={strings.viewsPlaceholder}
              value={manualViews}
              onChange={(e) => setManualViews(e.target.value)}
            />
          </div>
          <div>
            <label className="ss-field-label" htmlFor="manual-niche">
              {strings.nicheLabel}
            </label>
            <select id="manual-niche" name="manual_niche" value={manualNiche} onChange={(e) => setManualNiche(e.target.value)}>
              {[GENERAL, ...NICHES].map((n) => (
                <option key={n.key} value={n.key}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="ss-field-label" htmlFor="manual-format">
              {strings.formatLabel}
            </label>
            <select id="manual-format" name="manual_format" value={manualFormat} onChange={(e) => setManualFormat(e.target.value)}>
              <option value="long">{strings.formatLong}</option>
              <option value="short">{strings.formatShorts}</option>
            </select>
          </div>
        </div>
        <p className="yp-hint" style={{ margin: "12px 0 0" }}>
          <button type="button" className="yp-btn yp-btn--secondary" onClick={runManual}>
            {strings.estimate}
          </button>
        </p>
        {manualError ? (
          <p className="yp-error" role="alert" style={{ marginTop: 12 }}>
            {manualError}
          </p>
        ) : null}
      </details>
    </section>
  );
}
