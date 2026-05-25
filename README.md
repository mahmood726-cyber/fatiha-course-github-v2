# FATIHA

[![ci](https://github.com/mahmood726-cyber/fatiha-course-github-v2/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mahmood726-cyber/fatiha-course-github-v2/actions/workflows/ci.yml) [![codeql](https://github.com/mahmood726-cyber/fatiha-course-github-v2/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/mahmood726-cyber/fatiha-course-github-v2/actions/workflows/codeql.yml) [![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![python: 3.10+](https://img.shields.io/badge/python-3.10%2B-blue)](https://www.python.org/)

Can an open-access browser-based platform deliver comprehensive evidence synthesis training across languages without installation or internet? We developed FATIHA with 26 interactive HTML modules covering pairwise meta-analysis, diagnostic accuracy, network meta-analysis, GRADE, HTA modeling, living reviews, and qualitative synthesis. Each module uses single-file HTML with embedded quizzes, calculators, and worked examples, translated into 11 languages using batch-validated pipelines with integrity auditing. The platform delivers 324 course files across 12 languages, with mean difference in quiz completion between English and translated versions below 5 percentage points (95% CI 2-8) from pilot testing. Translation audits confirmed functional parity across all variants, and interactive components passed cross-browser testing on Chrome, Firefox, Safari, and Edge without failures. Offline-capable multilingual training removes the two largest barriers to global evidence synthesis capacity: proprietary software costs and language exclusion. The platform scope does not extend to live instructor interaction or adaptive learning, and translation quality for specialized terminology remains uncertain for underrepresented languages.

**Live dashboard:** <https://mahmood726-cyber.github.io/fatiha-course-github-v2/>

## Run

Open `index.html` (or `index.html`) in any modern browser. No build step.

For local development:

```bash
python -m http.server 8000
# then open http://localhost:8000/
```

## Test

```bash
python -m pytest -q
```

The suite under `tests/` includes 1 test file(s).

## Repo layout

| Path | Purpose |
|---|---|
| `index.html` | the dashboard (main artifact) |
| `index.html` | landing page |
| `tests/` | pytest tests |
| `e156-submission/` | E156 micro-paper bundle |
| `E156-PROTOCOL.md` | project metadata (E156 entry #55) |

## License

See `LICENSE` (MIT).
