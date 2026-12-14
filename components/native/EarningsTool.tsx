"use client";

import { useRef, useState, type FormEvent } from "react";
import { capabilityContracts } from "../../lib/capabilities";
import { formatMessage, type UiStrings } from "../../lib/ui-strings";
import { track } from "../../lib/shipsite-events";

// The niche code packs the benchmark RPM: floor(code / 1000) is the low, code % 1000 the high.
const contract = capabilityContracts.find((c) => c.id === "earnings-range")!;
const nicheOptions = (contract.inputs.find((i) => i.id === "niche")?.options ?? []).map((o) => ({ value: String(o.value), label: o.label }));

type Result = { low: number; high: number; rpmLow: number; rpmHigh: number; short: boolean; goal?: { amount: number; low: number; high: number; where: "in" | "above" | "below" } };

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")} million` : Math.round(n).toLocaleString("en-US"));
const parse = (text: string) => {
  const t = text.replace(/[\s,$]/g, "");
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) && n > 0 ? n : NaN;
};

export default function EarningsTool({ strings }: { strings: UiStrings }) {
  const [viewsText, setViewsText] = useState("");
  const [format, setFormat] = useState("1");
  const [niche, setNiche] = useState("6018");
  const [audience, setAudience] = useState("1");
  const [goalText, setGoalText] = useState("");
  const [state, setState] = useState<"idle" | "working" | "result" | "error">("idle");
  const [errorCode, setErrorCode] = useState<"invalid_input">();
  const [result, setResult] = useState<Result | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const viewsRef = useRef<HTMLInputElement>(null);
  const goalRef = useRef<HTMLInputElement>(null);

  const viewsValue = parse(viewsText);
  const goalValue = parse(goalText);
  const viewsOk = viewsValue !== undefined && !Number.isNaN(viewsValue);
  const goalOk = goalValue === undefined || !Number.isNaN(goalValue);
  const ready = viewsOk && goalOk;
  const short = format === "0";

  function run(e?: FormEvent) {
    e?.preventDefault();
    if (!viewsOk || Number.isNaN(goalValue)) {
      setState("error"); setErrorCode("invalid_input"); setResult(null);
      (viewsOk ? goalRef : viewsRef).current?.focus();
      return;
    }
    track("task_start", { capability: "earnings-range", retry: state === "result" });
    setState("working");
    const v = viewsValue as number;
    let rpmLow: number; let rpmHigh: number;
    if (short) { rpmLow = 0.04; rpmHigh = 0.15; }
    else { const code = Number(niche); const factor = Number(audience); rpmLow = Math.floor(code / 1000) * factor; rpmHigh = (code % 1000) * factor; }
    const low = (v * rpmLow) / 1000;
    const high = (v * rpmHigh) / 1000;
    const g = goalValue as number | undefined;
    const goal = g === undefined ? undefined : { amount: g, low: (g / rpmHigh) * 1000, high: (g / rpmLow) * 1000, where: g < low ? "below" : g > high ? "above" : "in" } as const;
    window.setTimeout(() => {
      setResult({ low, high, rpmLow, rpmHigh, short, goal });
      setState("result");
      track("task_complete", { capability: "earnings-range" });
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    }, 220);
  }

  const r = result;
  const goalPos = r?.goal ? Math.max(5, Math.min(100, (r.goal.amount / Math.max(r.goal.amount, r.high) / 1.1) * 100)) : 0;

  return (
    <form className="yp-tool" data-tool="earnings-range" data-capability="earnings-range" data-operation="earn" data-state={state} data-error={state === "error" ? errorCode : undefined} aria-label={strings.toolLabel} onSubmit={run} noValidate>
      <div className="yp-presets" role="group" aria-label={strings.presetsLabel}>
        <span>{strings.presetsLabel}</span>
        {[10000, 100000, 1000000].map((value) => (
          <button key={value} type="button" className="yp-chip" data-demo-sample={value === 100000 ? "" : undefined} aria-pressed={viewsValue === value}
            onClick={() => { setViewsText(String(value)); setState("idle"); }}>{value === 10000 ? "10K" : value === 100000 ? "100K" : "1M"}</button>
        ))}
      </div>
      <div className="yp-fields">
        <div className="yp-field">
          <label htmlFor="yp-views">{strings.viewsLabel}</label>
          <input ref={viewsRef} id="yp-views" name="monthly_views" type="text" inputMode="numeric" autoComplete="off" placeholder={strings.viewsPlaceholder} value={viewsText}
            aria-invalid={state === "error" && !viewsOk} aria-describedby={state === "error" && !viewsOk ? "yp-views-err" : undefined}
            onChange={(e) => { setViewsText(e.target.value); if (state === "error") setState("idle"); }} />
          {state === "error" && !viewsOk ? <p id="yp-views-err" className="yp-hint yp-error">{strings.viewsError}</p> : null}
        </div>
        <div className="yp-field">
          <label htmlFor="yp-format">{strings.formatLabel}</label>
          <div className="yp-seg" id="yp-format" role="radiogroup" aria-label={strings.formatLabel}>
            <button type="button" role="radio" aria-checked={!short} onClick={() => setFormat("1")}>{strings.formatLong}</button>
            <button type="button" role="radio" aria-checked={short} onClick={() => setFormat("0")}>{strings.formatShorts}</button>
          </div>
        </div>
        <div className="yp-field yp-field--disabled">
          <label htmlFor="yp-niche">{strings.nicheLabel}</label>
          <div className="yp-select-wrap">
            <select id="yp-niche" name="niche" value={niche} disabled={short} onChange={(e) => setNiche(e.target.value)}>
              {nicheOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
        <div className="yp-field yp-field--disabled">
          <label htmlFor="yp-audience">{strings.audienceLabel}</label>
          <div className="yp-select-wrap">
            <select id="yp-audience" name="audience" value={audience} disabled={short} onChange={(e) => setAudience(e.target.value)}>
              <option value="1">{strings.audienceGlobal}</option>
              <option value="4">{strings.audienceUS}</option>
            </select>
          </div>
        </div>
        <div className="yp-field">
          <label htmlFor="yp-goal">{strings.goalLabel}</label>
          <input ref={goalRef} id="yp-goal" name="goal" type="text" inputMode="decimal" autoComplete="off" placeholder={strings.goalPlaceholder} value={goalText}
            aria-invalid={state === "error" && viewsOk} aria-describedby={state === "error" && viewsOk ? "yp-goal-err" : "yp-goal-note"}
            onChange={(e) => { setGoalText(e.target.value); if (state === "error") setState("idle"); }} />
          {state === "error" && viewsOk ? <p id="yp-goal-err" className="yp-hint yp-error">{strings.goalError}</p> : <p id="yp-goal-note" className="yp-hint">{strings.goalHint}</p>}
        </div>
      </div>
      <button className="yp-btn yp-btn--primary yp-calculate" type="submit" data-demo-run="" data-jtbd-action="earnings-range" aria-disabled={!ready || state === "working"} aria-busy={state === "working"}>
        {state === "working" ? strings.calculating : ready ? strings.calculate : strings.calculateNeedViews}
      </button>
      <div className="yp-result" ref={resultRef} data-tool-output="" data-state={state} aria-live="polite">
        {state === "working" ? (
          <p className="yp-working" role="status"><span className="yp-bar" aria-hidden="true"><span /></span>{strings.calculating}</p>
        ) : null}
        {state === "result" && r ? (
          <div className="yp-result-card">
            <p className="yp-result-title">{strings.resultTitle}</p>
            <p className="yp-result-figure">{money(r.low)} <span>to</span> {money(r.high)} <small>{strings.aMonth}</small></p>
            <p className="yp-hint">{strings.afterShare}</p>
            <dl className="yp-figures">
              <div><dt>{strings.perDay}</dt><dd>{money(r.low / 30)} to {money(r.high / 30)}</dd></div>
              <div><dt>{strings.perYear}</dt><dd>{money(r.low * 12)} to {money(r.high * 12)}</dd></div>
              <div><dt>{strings.perThousand}</dt><dd>{money(r.rpmLow)} to {money(r.rpmHigh)}</dd></div>
            </dl>
            {r.goal ? (
              <div className="yp-goal">
                <p className="yp-goal-title">{strings.viewsNeededTitle}</p>
                <p>{formatMessage(strings.goalNeeded, { low: views(r.goal.low), high: views(r.goal.high), goal: money(r.goal.amount) })}</p>
                {r.goal.where !== "in" ? <p>{formatMessage(r.goal.where === "below" ? strings.goalLess : strings.goalMore, { more: views(Math.abs(r.goal.amount - (r.goal.where === "below" ? r.low : r.high))) })}</p> : null}
                <div className="yp-range" role="img" aria-label={formatMessage(strings.rangeBarLabel, { low: money(r.low), high: money(r.high), goal: money(r.goal.amount), where: r.goal.where === "in" ? strings.goalWithin : r.goal.where === "above" ? strings.goalBeyond : strings.goalBelow })}>
                  <span className="yp-range-band" style={{ width: `${Math.max(8, 100 - goalPos)}%` }} />
                  <span className="yp-range-flag" style={{ left: `${goalPos}%` }}>{money(r.goal.amount)}</span>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </form>
  );
}
