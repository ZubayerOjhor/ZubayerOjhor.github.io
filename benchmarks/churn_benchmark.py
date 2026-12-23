"""Churn model benchmark on synthetic data.

What this is: a public, repeatable test of the method I use for merchant churn
(time-based split, simple-rule baseline, precision in the top of the list, risk bands).
What this is not: results from any company. Every merchant here is simulated.

Run:  python churn_benchmark.py        (numpy, pandas, scikit-learn)
Out:  results/churn.json
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, brier_score_loss, roc_auc_score
from sklearn.preprocessing import StandardScaler

SEED = 20261223
N, DAYS, HUBS = 6000, 540, 40
SILENT = 30          # churned = 30 days in a row without an order
WINDOW = 30          # prediction window: that silence starts by the end of the next 30 days. It may
                     # already have started: the merchant ordered in the last 14 days and has not ordered since
ACTIVE = 14          # scored only if the merchant ordered in the last 14 days
TENURE = 28          # and has been a customer for at least 28 days, so there is history to read
# daily chances for a healthy merchant
H_DECLINE, H_SUDDEN, H_PAUSE = 0.0016, 0.0007, 0.0012

# time-based split, by snapshot day. Gaps of 60+ days keep every training label
# fully known before the next block starts.
TRAIN = range(63, 246, 7)
VALID = range(308, 365, 7)
TEST = range(427, 477, 7)


def simulate(rng):
    """Daily orders, failed deliveries and returns for N merchants."""
    hub = rng.integers(0, HUBS, N)
    join = np.where(rng.random(N) < 0.55, rng.integers(-400, 1, N), rng.integers(1, DAYS - 90, N))
    base = np.clip(rng.lognormal(np.log(2.5), 1.0, N), 0.3, 80)
    weekday = np.array([1.05, 1.10, 1.05, 1.00, 1.00, 0.35, 0.85])
    closed_friday = rng.random(N) < 0.5
    bursty = rng.random(N) < 0.15            # sells in campaigns: on for a while, then off
    on, switch_in = np.ones(N, bool), rng.integers(4, 19, N)
    fail_base = np.clip(rng.beta(4, 28, N), 0.03, 0.4)
    ret_base = np.clip(rng.beta(3, 22, N), 0.02, 0.4)
    decay = rng.uniform(0.90, 0.97, N)       # how fast a declining merchant fades
    size = np.where(base < 1, 1.6, np.where(base > 8, 0.6, 1.0))

    shock = np.zeros((HUBS, DAYS))           # service problems at a hub raise failed deliveries
    for h in range(HUBS):
        for _ in range(rng.poisson(DAYS / 150)):
            start, length = rng.integers(0, DAYS), rng.integers(10, 21)
            shock[h, start:start + length] += rng.uniform(0.08, 0.22)

    state = np.zeros(N, int)                 # 0 healthy, 1 declining, 2 gone, 3 paused
    mult, pause_left = np.ones(N), np.zeros(N, int)
    O = np.zeros((N, DAYS), np.int32); F = np.zeros_like(O); R = np.zeros_like(O)
    for t in range(DAYS):
        joined = join <= t
        fail_t = np.clip(fail_base + shock[hub, t], 0, 0.7)
        healthy = (state == 0) & joined
        new = np.where(t - join < 60, 1.8, 1.0)
        h_dec = H_DECLINE * size * new * np.exp(6 * (fail_t - 0.125))
        u = rng.random(N)
        to_dec = healthy & (u < h_dec)
        to_gone = healthy & ~to_dec & (u < h_dec + H_SUDDEN)          # leaves with no warning
        to_pause = healthy & ~to_dec & ~to_gone & (u < h_dec + H_SUDDEN + H_PAUSE)
        state[to_dec] = 1; state[to_gone] = 2
        state[to_pause] = 3; pause_left[to_pause] = rng.integers(7, 36, to_pause.sum())

        dec = state == 1
        mult[dec] *= decay[dec]
        recover = dec & (rng.random(N) < 0.010)
        state[recover] = 0; mult[recover] = 1.0
        state[dec & ~recover & (mult < 0.15)] = 2

        paused = state == 3
        pause_left[paused] -= 1
        back = paused & (pause_left <= 0)
        state[back] = 0

        switch_in[bursty] -= 1
        flip = bursty & (switch_in <= 0)
        on[flip] = ~on[flip]
        switch_in[flip] = np.where(on[flip], rng.integers(6, 19, flip.sum()), rng.integers(4, 21, flip.sum()))

        wf = np.full(N, weekday[t % 7])
        if t % 7 == 5:
            wf[closed_friday] = 0.0
        lam = base * wf * mult * on * np.isin(state, (0, 1)) * joined
        O[:, t] = rng.poisson(lam)
        F[:, t] = rng.binomial(O[:, t], fail_t)
        R[:, t] = rng.binomial(O[:, t], np.clip(ret_base + 0.6 * (fail_t - fail_base), 0, 0.8))
    return O, F, R, join


FEATURES = {
    "drop_7d": "Orders in the last 7 days against its own previous four weeks",
    "days_since_last": "Days since the last order",
    "active_days_14": "Days with an order in the last 14",
    "active_change": "Active days against its own earlier pace",
    "fail_rate_14": "Failed delivery rate in the last 14 days",
    "fail_change": "Failed delivery rate against its own earlier rate",
    "return_rate_28": "Return rate in the last 28 days",
    "return_change": "Return rate against its own earlier rate",
    "size": "Usual order volume",
    "tenure": "Time as a customer",
    "usual_gap": "Longest quiet spell it usually has",
}


def build_table(O, F, R, join, snaps):
    """One row per merchant per snapshot day. Features use only days up to the snapshot."""
    pad = lambda A: np.concatenate([np.zeros((N, 1), np.int64), np.cumsum(A, axis=1)], axis=1)
    cO, cF, cR, cA = pad(O), pad(F), pad(R), pad(O > 0)
    win = lambda c, s, a, b: c[:, s + 1 - a] - c[:, max(0, s + 1 - b)]   # sum over days s-b+1 .. s-a, never before day 0
    idx = np.arange(DAYS)
    last = np.maximum.accumulate(np.where(O > 0, idx, -1), axis=1)            # last order day <= d
    nxt = np.minimum.accumulate(np.where(O > 0, idx, 10**6)[:, ::-1], axis=1)[:, ::-1]  # next order day >= d
    rows = []
    for s in snaps:
        o7, o14, o28p, o56 = win(cO, s, 0, 7), win(cO, s, 0, 14), win(cO, s, 7, 35), win(cO, s, 0, 56)
        a14, a28p = win(cA, s, 0, 14), win(cA, s, 14, 42)
        f14, f56p, o56p = win(cF, s, 0, 14), win(cF, s, 14, 70), win(cO, s, 14, 70)
        r28, r56p = win(cR, s, 0, 28), win(cR, s, 28, 84)
        o28, o56pp = win(cO, s, 0, 28), win(cO, s, 28, 84)
        gap = np.zeros(N, int); run = np.zeros(N, int)
        for d in range(max(0, s - 69), s - 13):                           # quiet spells before the last two weeks
            run = np.where(O[:, d] > 0, 0, run + 1); gap = np.maximum(gap, run)
        tenure = np.minimum(s - join, 400)
        keep = (o14 > 0) & (s - join >= TENURE)
        L = last[:, s + WINDOW]                                   # last order on or before day s+30
        after = np.where(L + 1 < DAYS, nxt[np.arange(N), np.minimum(L + 1, DAYS - 1)], 10**6)
        y = (after > L + SILENT).astype(int)                      # then 30 silent days: churned
        df = pd.DataFrame({
            "merchant": np.arange(N), "snap": s, "y": y, "already": y * (L <= s),   # already: no order after the scoring day
            "drop_7d": np.log((o7 + 0.5) / (o28p / 4 + 0.5)),
            "days_since_last": s - last[:, s],
            "active_days_14": a14,
            "active_change": a14 - a28p / 2,
            "fail_rate_14": f14 / (o14 + 1),
            "fail_change": f14 / (o14 + 1) - f56p / (o56p + 1),
            "return_rate_28": r28 / (o28 + 1),
            "return_change": r28 / (o28 + 1) - r56p / (o56pp + 1),
            "size": np.log1p(o56 / 56),
            "tenure": tenure,
            "usual_gap": gap,
            "_o7": o7, "_prev_week": o28p / 4, "_a_prev": a28p / 2, "_f14": f14 / np.maximum(o14, 1), "_f56": f56p / np.maximum(o56p, 1),
            "_r28": r28 / np.maximum(o28, 1), "_r56": r56p / np.maximum(o56pp, 1),
        })
        rows.append(df[keep])
    return pd.concat(rows, ignore_index=True)


def weekly_list(y, score, snap, share=0.10):
    """The account team works a fresh list each week, so the top 10% is picked inside each week."""
    pick = np.zeros(len(y), bool)
    for s in np.unique(snap):
        idx = np.where(snap == s)[0]
        k = max(1, int(round(len(idx) * share)))
        pick[idx[np.argsort(-score[idx], kind="stable")[:k]]] = True
    return pick


def scorecard(y, score, snap):
    pick = weekly_list(y, score, snap)
    precision = y[pick].mean()
    return {"roc_auc": roc_auc_score(y, score), "avg_precision": average_precision_score(y, score),
            "precision_top10": precision, "recall_top10": y[pick].sum() / y.sum(), "lift_top10": precision / y.mean(),
            "listed": int(pick.sum())}


def main():
    rng = np.random.default_rng(SEED)
    O, F, R, join = simulate(rng)
    tr, va, te = (build_table(O, F, R, join, list(b)) for b in (TRAIN, VALID, TEST))
    cols = list(FEATURES)
    Xtr, ytr, Xva, yva, Xte, yte = tr[cols].values, tr.y.values, va[cols].values, va.y.values, te[cols].values, te.y.values

    sc = StandardScaler().fit(Xtr)
    logit = LogisticRegression(C=1.0, max_iter=2000).fit(sc.transform(Xtr), ytr)
    gbm = HistGradientBoostingClassifier(max_iter=200, learning_rate=0.06, max_leaf_nodes=15,
                                         l2_regularization=1.0, random_state=SEED).fit(Xtr, ytr)
    p = {"logistic": {"valid": logit.predict_proba(sc.transform(Xva))[:, 1], "test": logit.predict_proba(sc.transform(Xte))[:, 1]},
         "boosting": {"valid": gbm.predict_proba(Xva)[:, 1], "test": gbm.predict_proba(Xte)[:, 1]}}
    # the model is chosen on the validation block, never on the test block
    chosen = max(p, key=lambda m: average_precision_score(yva, p[m]["valid"]))
    sva, ste = va.snap.values, te.snap.values
    rules = {"rule_drop": -te.drop_7d.values, "rule_recency": te.days_since_last.values.astype(float)}
    rule_valid = {"rule_drop": -va.drop_7d.values, "rule_recency": va.days_since_last.values.astype(float)}
    best_rule = max(rules, key=lambda r: average_precision_score(yva, rule_valid[r]))

    score = p[chosen]["test"]
    # tenths of the list, cut inside each week and then added up
    tenth = np.zeros(len(yte), int)
    for wk in TEST:
        idx = np.where(ste == wk)[0]
        for i, part in enumerate(np.array_split(idx[np.argsort(-score[idx], kind="stable")], 10)):
            tenth[part] = i
    deciles = [{"decile": i + 1, "merchant_weeks": int((tenth == i).sum()), "churned": int(yte[tenth == i].sum()),
                "rate": float(yte[tenth == i].mean())} for i in range(10)]
    cum = np.cumsum([d["churned"] for d in deciles]) / yte.sum()
    for d, c in zip(deciles, cum):
        d["share_of_churn_so_far"] = float(c)

    # risk bands: cut-offs fixed on the validation block, then applied unchanged to the test block
    hi_cut, mid_cut = np.quantile(p[chosen]["valid"], [0.90, 0.70])
    bands = []
    for name, mask in (("High", score >= hi_cut), ("Medium", (score < hi_cut) & (score >= mid_cut)), ("Low", score < mid_cut)):
        bands.append({"band": name, "merchant_weeks": int(mask.sum()), "share": float(mask.mean()),
                      "churned": int(yte[mask].sum()), "rate": float(yte[mask].mean()),
                      "predicted": float(score[mask].mean()), "share_of_churn": float(yte[mask].sum() / yte.sum())})

    listed = weekly_list(yte, score, ste)
    weekly = [float(yte[listed & (ste == wk)].mean()) for wk in TEST]
    # the same merchant can appear in several weeks, so also count each merchant once
    mer = te.merchant.values
    leavers = np.unique(mer[yte == 1])
    caught = np.unique(mer[(yte == 1) & listed])                 # on the list in a week when it was about to leave
    people = {"merchants": int(len(np.unique(mer))), "leavers": int(len(leavers)), "leavers_listed": int(len(caught)),
              "share_of_leavers_listed": float(len(caught) / len(leavers)),
              "already_silent": int(te.already.sum()), "already_silent_share": float(te.already.sum() / yte.sum())}

    # one worked example, explained with exact Shapley values on the chosen model.
    # value of a set of reasons = average predicted probability when those reasons take this
    # merchant's values and the others are drawn from 300 training rows (interventional SHAP,
    # probability scale). With 11 reasons all 2,048 combinations can be computed exactly.
    model = (lambda X: gbm.predict_proba(X)[:, 1]) if chosen == "boosting" else (lambda X: logit.predict_proba(sc.transform(X))[:, 1])
    last = (te.snap == max(TEST)).values & (score >= hi_cut)
    cand = np.where(last)[0]
    i = cand[np.argsort(score[cand], kind="stable")[len(cand) // 2]]   # the middle merchant of the High band, fixed before looking
    row, x = te.iloc[i], Xte[i]
    bg = Xtr[np.random.default_rng(SEED + 1).choice(len(Xtr), 300, replace=False)]
    M = len(cols)
    value = np.zeros(2 ** M)
    for mask in range(2 ** M):
        on = np.array([(mask >> k) & 1 for k in range(M)], bool)
        Z = bg.copy(); Z[:, on] = x[on]
        value[mask] = model(Z).mean()
    from math import factorial
    weight = [factorial(k) * factorial(M - k - 1) / factorial(M) for k in range(M)]
    shap = np.zeros(M)
    for mask in range(2 ** M):
        size = bin(mask).count("1")
        for k in range(M):
            if not (mask >> k) & 1:
                shap[k] += weight[size] * (value[mask | (1 << k)] - value[mask])
    assert abs(value[0] + shap.sum() - value[-1]) < 1e-9          # the parts add up to the score
    said = {
        "drop_7d": f"{int(row._o7)} orders in the last 7 days, against {row._prev_week:.0f} a week before that",
        "days_since_last": f"{int(row.days_since_last)} days since the last order",
        "active_days_14": f"Ordered on {int(row.active_days_14)} of the last 14 days",
        "active_change": f"Active days down to {int(row.active_days_14)} in two weeks, from {row._a_prev:.0f} before",
        "fail_rate_14": f"{100 * row._f14:.0f}% of deliveries failed in the last 14 days",
        "fail_change": f"Failed deliveries: {100 * row._f14:.0f}% in the last 14 days, {100 * row._f56:.0f}% before",
        "return_rate_28": f"{100 * row._r28:.0f}% of parcels returned in the last 28 days",
        "return_change": f"Returns: {100 * row._r28:.0f}% in the last 28 days, {100 * row._r56:.0f}% before",
        "size": f"A small account: about {7 * np.expm1(row['size']):.0f} orders a week, so quiet weeks are normal for it" if np.expm1(row['size']) < 1 else f"About {np.expm1(row['size']):.1f} orders a day over eight weeks",
        "tenure": f"A customer for {int(row.tenure)}{'+' if row.tenure >= 400 else ''} days",
        "usual_gap": f"Longest quiet spell before this: {int(row.usual_gap)} days",
    }
    parts = sorted(({"feature": c, "text": said[c], "points": float(100 * shap[k])} for k, c in enumerate(cols)),
                   key=lambda d: -abs(d["points"]))
    example = {"merchant": int(row.merchant), "base_prob": float(value[0]), "score": float(value[-1]), "churned": int(yte[i]), "top": parts[:4],
               "rest_points": float(sum(d["points"] for d in parts[4:])), "background_rows": 300}

    out = {
        "seed": SEED,
        "setup": {"merchants": N, "days": DAYS, "merchant_days": int(N * DAYS), "silent_days": SILENT, "window_days": WINDOW,
                  "active_days": ACTIVE, "tenure_days": TENURE, "features": len(cols),
                  "train": {"rows": int(len(tr)), "snapshots": len(TRAIN), "first_day": min(TRAIN), "last_day": max(TRAIN), "rate": float(ytr.mean()), "merchants": int(tr.merchant.nunique())},
                  "valid": {"rows": int(len(va)), "snapshots": len(VALID), "first_day": min(VALID), "last_day": max(VALID), "rate": float(yva.mean()), "merchants": int(va.merchant.nunique())},
                  "test": {"rows": int(len(te)), "snapshots": len(TEST), "first_day": min(TEST), "last_day": max(TEST), "rate": float(yte.mean()),
                           "churned": int(yte.sum())} | people},
        "chosen": chosen, "best_rule": best_rule,
        "valid": {m: scorecard(yva, p[m]["valid"], sva) for m in p} | {r: scorecard(yva, rule_valid[r], sva) for r in rules},
        "test": {m: scorecard(yte, p[m]["test"], ste) for m in p} | {r: scorecard(yte, rules[r], ste) for r in rules},
        "brier": {"model": float(brier_score_loss(yte, score)), "base_rate_only": float(brier_score_loss(yte, np.full(len(yte), ytr.mean())))},
        "deciles": deciles, "bands": bands,
        "weekly_precision_top10": {"min": float(min(weekly)), "max": float(max(weekly)), "weeks": len(weekly)},
        "example": example,
        "feature_names": FEATURES,
    }
    out = json.loads(json.dumps(out, default=float))
    Path(__file__).with_name("results").mkdir(exist_ok=True)
    Path(__file__).with_name("results").joinpath("churn.json").write_text(json.dumps(out, indent=1))
    t = out["test"]
    print(f"test merchant-weeks {len(te):,} from {people['merchants']:,} merchants, positive {yte.mean():.1%}, chosen: {chosen}, best rule: {best_rule}")
    print("  ", people)
    for m in t:
        print(f"  {m:13s} AUC {t[m]['roc_auc']:.3f}  AP {t[m]['avg_precision']:.3f}  P@10% {t[m]['precision_top10']:.1%}  R@10% {t[m]['recall_top10']:.1%}  lift {t[m]['lift_top10']:.1f}x")
    for b in bands:
        print(f"  {b['band']:6s} {b['share']:.1%} of merchants, churn {b['rate']:.1%} (predicted {b['predicted']:.1%}), {b['share_of_churn']:.1%} of all churn")
    print("  weekly P@10% range", f"{min(weekly):.1%} to {max(weekly):.1%}")
    print("  example", json.dumps(example, indent=1)[:900])


if __name__ == "__main__":
    main()
