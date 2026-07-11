"""Regression coverage for the embedded forest-plot statistical calculator.

The interactive calculators in
``e156-submission/assets/meta-analysis-methods-course.html`` are plain JS with
no automated coverage. This test drives the ACTUAL shipped ``generateForest()``
through a headless Node harness (``forest_calc_harness.mjs``) and asserts:

* degenerate inputs (k<2, se=0, invalid rows) render a friendly error rather
  than ``NaN`` (regression for the k=1 / equal-CI NaN bug), and
* valid homogeneous/heterogeneous datasets reproduce a DerSimonian-Laird
  (metafor-style) reference for pooled RR / CI / I2, and
* the prediction-interval df uses the portfolio-standard t_{k-1} convention.

Skips (does not fail) when Node.js is not installed on the runner.
"""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest

HARNESS = Path(__file__).resolve().parent / "forest_calc_harness.mjs"


@pytest.mark.skipif(shutil.which("node") is None, reason="node.js not available")
def test_forest_calculator_contracts() -> None:
    assert HARNESS.exists(), "forest calculator harness missing"
    proc = subprocess.run(
        ["node", str(HARNESS)],
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert proc.returncode == 0, (
        "forest calculator harness reported failures:\n"
        f"{proc.stdout}\n{proc.stderr}"
    )
