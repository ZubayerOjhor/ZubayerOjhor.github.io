"""Demand forecast benchmark on synthetic data.

What this is: a public, repeatable backtest of the way I choose a forecasting method
(rolling origins, a "last month carried forward" baseline, error by how far ahead).
What this is not: results from any company. Every hub here is simulated.

Run:  python forecast_benchmark.py     (numpy, pandas)
Out:  results/forecast.json
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd

SEED = 20261223
HUBS = 30
DATES = pd.date_range("2023-07-01", "2026-06-30", freq="D")
T = len(DATES)
HORIZON = 119                      # 17 weeks, the planning horizon
REPORT = 5                         # the five newest forecast dates report the result
SELECT = 4                         # four earlier dates pick the method. Their last outcome is known
ORIGINS = SELECT + REPORT          # before the first reporting forecast is made, so nothing looks ahead
BUCKETS = [("Weeks 1 to 4", 0, 4), ("Weeks 5 to 8", 4, 8), ("Weeks 9 to 13", 8, 13), ("Weeks 14 to 17", 13, 17)]
FESTIVALS = pd.to_datetime(["2024-04-10", "2024-06-17", "2025-03-31", "2025-06-07", "2026-03-20", "2026-05-27"])
SALE_DAYS = [(11, 11), (12, 12)]


def rel_festival():
    """Days from the nearest festival day (negative = before). 99 when far away."""
    day = np.arange(T)
    rel = np.full(T, 99)
    for f in FESTIVALS:
        d = day - DATES.get_loc(f)
        near = np.abs(d) < np.abs(rel)
        rel[near] = d[near]
    return np.where((rel >= -14) & (rel <= 8), rel, 99)


REL = rel_festival()
WEEKDAY = DATES.dayofweek.values           # Monday = 0, Friday = 4
DOM = DATES.day.values
SALE = np.array([any((d.month, d.day) == s or ((d - pd.Timedelta(days=1)).month, (d - pd.Timedelta(days=1)).day) == s for s in SALE_DAYS) for d in DATES])


def simulate(rng):
    """Daily parcels for each hub. Some of what moves demand is deliberately not available to any model."""
    Y = np.zeros((HUBS, T))
    month_id = (DATES.year - DATES.year[0]) * 12 + DATES.month - DATES.month[0]
    months = month_id.max() + 1
    regime = np.zeros(months)                                   # network-wide ups and downs
    for m in range(1, months):
        regime[m] = 0.7 * regime[m - 1] + rng.normal(0, 0.025)
    fest_year = {f: rng.uniform(0.7, 1.3) for f in FESTIVALS}   # each festival is stronger or weaker than the last
    for h in range(HUBS):
        level = rng.lognormal(np.log(700), 0.7)
        g = np.zeros(months); g[0] = rng.uniform(0.005, 0.025)
        for m in range(1, months):
            g[m] = np.clip(g[m - 1] + rng.normal(0, 0.005), -0.01, 0.04)
        trend = np.cumsum(g[month_id] / 30.4)
        wk = np.array([1.08, 1.05, 1.03, 1.02, 0.38, 0.92, 1.10]) * rng.normal(1, 0.04, 7)
        early, late = rng.normal(1.06, 0.02), rng.normal(1.04, 0.02)
        lift, dip = rng.uniform(0.15, 0.32), rng.uniform(0.12, 0.25)
        y = level * np.exp(trend + regime[month_id]) * wk[WEEKDAY]
        y *= np.where(DOM <= 7, early, np.where(DOM >= 25, late, 1.0))
        for f in FESTIVALS:
            d = np.arange(T) - DATES.get_loc(f)
            k = fest_year[f] * rng.uniform(0.85, 1.15)
            y *= np.where((d >= -14) & (d <= -4), 1 + lift * k * (d + 15) / 11, 1.0)
            y *= np.where((d >= -3) & (d <= -1), 0.8, 1.0)
            y *= np.where((d >= 0) & (d <= 3), dip, 1.0)
            y *= np.where((d >= 4) & (d <= 8), 0.6 + 0.08 * (d - 4), 1.0)
        y *= np.where(SALE, rng.uniform(1.4, 1.7), 1.0)
        for _ in range(rng.poisson(T / 120)):                   # local trouble: strikes, floods, a closed road
            s, n = rng.integers(0, T), rng.integers(2, 6)
            y[s:s + n] *= rng.uniform(0.5, 0.8)
        Y[h] = rng.poisson(y * rng.lognormal(0, 0.07, T))
    return Y


# ---------- forecasting methods. Each sees only days up to the origin. ----------
def last_month(y, o):
    """What planning used before: last month's daily average, carried forward."""
    return np.full(HORIZON, y[o - 27:o + 1].mean())


def same_weekday(y, o):
    """Average of the last four of each weekday, repeated."""
    prof = np.array([y[o - 27:o + 1][WEEKDAY[o - 27:o + 1] == d].mean() for d in range(7)])
    return prof[WEEKDAY[o + 1:o + 1 + HORIZON]]


def trend_weekday(y, o):
    """Candidate A: recent level, a damped trend from the last 26 weeks, and the weekday pattern."""
    weeks = y[o - 181:o + 1].reshape(26, 7).sum(axis=1)
    slope = np.polyfit(np.arange(26), np.log(weeks + 1), 1)[0] / 7          # per day, in logs
    ahead = np.arange(1, HORIZON + 1)
    damp = (1 - 0.985 ** ahead) / (1 - 0.985)                               # growth fades with distance
    recent = y[o - 55:o + 1]
    prof = np.array([recent[WEEKDAY[o - 55:o + 1] == d].mean() for d in range(7)]) / recent.mean()
    return y[o - 27:o + 1].mean() * np.exp(slope * (damp + 14)) * prof[WEEKDAY[o + 1:o + 1 + HORIZON]]


def design(idx, t0):
    d = idx - t0
    cols = [np.ones(len(idx)), d / 365.0]
    cols += [(WEEKDAY[idx] == k).astype(float) for k in range(1, 7)]
    cols += [(DOM[idx] <= 7).astype(float), (DOM[idx] >= 25).astype(float)]
    r = REL[idx]
    cols += [np.where((r >= -14) & (r <= -4), (r + 15) / 11.0, 0.0), ((r >= -3) & (r <= -1)).astype(float),
             ((r >= 0) & (r <= 3)).astype(float), np.where((r >= 4) & (r <= 8), 1 - (r - 4) / 5.0, 0.0), SALE[idx].astype(float)]
    return np.column_stack(cols)


def calendar_regression(y, o):
    """Candidate B: weekday, start and end of month, festival and sale-day effects learned from history,
    on top of a damped trend, re-anchored to the last four weeks."""
    start = max(0, o - 729)
    idx = np.arange(start, o + 1)
    X, z = design(idx, o), np.log(y[idx] + 1)
    pen = 1.0 * np.eye(X.shape[1]); pen[0, 0] = 0
    beta = np.linalg.solve(X.T @ X + pen, X.T @ z)
    fut = np.arange(o + 1, o + 1 + HORIZON)
    Xf = design(fut, o)
    ahead = np.arange(1, HORIZON + 1)
    Xf[:, 1] = ((1 - 0.985 ** ahead) / (1 - 0.985)) / 365.0                 # damped trend
    calm = REL[idx[-28:]] == 99                                             # anchor on ordinary days only
    if calm.sum() >= 14:
        beta[0] += np.mean(z[-28:][calm] - (X[-28:] @ beta)[calm])
    return np.exp(Xf @ beta) - 1


METHODS = {"last_month": last_month, "same_weekday": same_weekday, "trend_weekday": trend_weekday, "calendar_regression": calendar_regression}
LABEL = {"last_month": "Last month carried forward", "same_weekday": "Last four of each weekday",
         "trend_weekday": "Candidate A: trend and weekday", "calendar_regression": "Candidate B: calendar model"}


def wape(a, f):
    return float(np.abs(a - f).sum() / a.sum())


def main():
    rng = np.random.default_rng(SEED)
    Y = simulate(rng)
    report_days = [T - 1 - HORIZON - 28 * k for k in range(REPORT)][::-1]
    select_days = [report_days[0] - HORIZON - 28 * k for k in range(SELECT)][::-1]
    assert select_days[-1] + HORIZON <= report_days[0]          # every selection outcome is in the past by then
    origins = select_days + report_days
    A = np.zeros((ORIGINS, HUBS, HORIZON))
    P = {m: np.zeros((ORIGINS, HUBS, HORIZON)) for m in METHODS}
    for i, o in enumerate(origins):
        for h in range(HUBS):
            A[i, h] = Y[h, o + 1:o + 1 + HORIZON]
            for m, fn in METHODS.items():
                P[m][i, h] = np.maximum(fn(Y[h], o), 0)
    weekly = lambda Z: Z.reshape(Z.shape[0], HUBS, 17, 7).sum(axis=3)      # weekly totals: what a planner staffs for
    AW, PW = weekly(A), {m: weekly(P[m]) for m in METHODS}
    sel, rep = slice(0, SELECT), slice(SELECT, ORIGINS)

    selection = {m: wape(AW[sel], PW[m][sel]) for m in METHODS}
    chosen = min(("trend_weekday", "calendar_regression"), key=selection.get)

    def block(part):
        out = {}
        for m in METHODS:
            out[m] = {"weekly_wape": wape(AW[part], PW[m][part]), "daily_wape": wape(A[part], P[m][part]),
                      "bias": float((PW[m][part] - AW[part]).sum() / AW[part].sum()),
                      "by_horizon": [wape(AW[part][:, :, a:b], PW[m][part][:, :, a:b]) for _, a, b in BUCKETS]}
        return out
    report = block(rep)
    base = report["last_month"]
    for m in METHODS:
        report[m]["vs_last_month"] = 1 - report[m]["weekly_wape"] / base["weekly_wape"]
        report[m]["mae_weekly_per_day"] = float(np.abs(AW[rep] - PW[m][rep]).mean() / 7)

    # likely range: for each reporting origin, the 10th and 90th percentile of past forecast misses at the
    # same distance, using only misses that would already have been known on that day
    ratio = np.log((AW + 1) / (PW[chosen] + 1))
    inside = total = 0; widths = [[] for _ in range(17)]
    for i in range(SELECT, ORIGINS):
        for w in range(17):
            known = [j for j in range(i) if origins[j] + 7 * (w + 1) <= origins[i]]
            if len(known) < 2:
                continue
            lo, hi = np.quantile(ratio[known, :, w], [0.10, 0.90])
            inside += ((ratio[i, :, w] >= lo) & (ratio[i, :, w] <= hi)).sum(); total += HUBS
            widths[w].append((np.exp(hi) - np.exp(lo)) / 2)
    cover = {"target": 0.80, "actual": float(inside / total), "checked": int(total),
             "half_width_weeks_1_4": float(np.mean([np.mean(x) for x in widths[0:4] if x])),
             "half_width_weeks_9_13": float(np.mean([np.mean(x) for x in widths[8:13] if x])),
             "half_width_weeks_14_17": float(np.mean([np.mean(x) for x in widths[13:17] if x]))}

    out = {
        "seed": SEED,
        "setup": {"hubs": HUBS, "days": T, "first_day": str(DATES[0].date()), "last_day": str(DATES[-1].date()),
                  "horizon_days": HORIZON, "horizon_weeks": 17, "origins": ORIGINS, "selection_origins": SELECT,
                  "report_origins": ORIGINS - SELECT, "first_origin": str(DATES[origins[0]].date()),
                  "first_report_origin": str(DATES[origins[SELECT]].date()), "last_origin": str(DATES[origins[-1]].date()),
                  "last_selection_origin": str(DATES[origins[SELECT - 1]].date()),
                  "last_selection_outcome": str(DATES[origins[SELECT - 1] + HORIZON].date()),
                  "forecasts_scored": int((ORIGINS - SELECT) * HUBS * 17), "avg_daily_parcels_per_hub": float(Y[:, -365:].mean())},
        "chosen": chosen, "labels": LABEL, "buckets": [b[0] for b in BUCKETS],
        "selection_weekly_wape": selection, "report": report, "range": cover,
    }
    Path(__file__).with_name("results").mkdir(exist_ok=True)
    Path(__file__).with_name("results").joinpath("forecast.json").write_text(json.dumps(out, indent=1))
    print("origins", [str(DATES[o].date()) for o in origins], "chosen:", chosen)
    print("selection WAPE", {m: round(v, 4) for m, v in selection.items()})
    for m in METHODS:
        r = report[m]
        print(f"  {m:20s} weekly WAPE {r['weekly_wape']:.1%}  daily {r['daily_wape']:.1%}  bias {r['bias']:+.1%}  by horizon " +
              " ".join(f"{x:.1%}" for x in r["by_horizon"]) + f"  vs last month {r['vs_last_month']:+.0%}")
    print("  range", cover)


if __name__ == "__main__":
    main()
