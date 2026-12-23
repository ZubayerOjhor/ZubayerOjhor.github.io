# zubayerojhor.me

Source of my portfolio site. Plain HTML, CSS and JavaScript, no framework.

- `src/content.js` holds everything the site says. `node build.js` renders it into `docs/`, which GitHub Pages serves.
- `static/planner/` is the forecast and capacity planner demo.
- `benchmarks/` holds two Python scripts that test a churn model and a demand forecast on simulated data, and the results they wrote. The site reads its model figures from those result files, so nothing is typed in by hand.

## Run it

```
node build.js
node serve.js          # http://localhost:8920
```

## Re-run the benchmarks

```
cd benchmarks
pip install -r requirements.txt
python churn_benchmark.py
python forecast_benchmark.py
```

The seed is fixed, so the numbers come out the same.

## Data

Every demo and benchmark uses invented data. No company data, names or figures are in this repository.
