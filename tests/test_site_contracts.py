"""Static contracts for the root course-library landing page."""

from __future__ import annotations

import re
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
INDEX_HTML = REPO_ROOT / "index.html"
ASSETS_DIR = REPO_ROOT / "e156-submission" / "assets"
HREF_RE = re.compile(r'href="([^"]+)"', re.IGNORECASE)
BASE_RE = re.compile(r"<base\s+href=\"([^\"]+)\"", re.IGNORECASE)


def _resolve_local_href(base_href: str, href: str) -> Path:
    base_path = (REPO_ROOT / base_href).resolve()
    base_dir = base_path if base_href.endswith("/") else base_path.parent
    return (base_dir / href).resolve()


def test_root_index_points_at_shipped_assets_tree() -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")

    base_match = BASE_RE.search(html)
    assert base_match, "expected root index to declare a base href"
    assert base_match.group(1) == "e156-submission/assets/"
    assert ASSETS_DIR.is_dir()


def test_root_index_local_links_resolve_under_base_path() -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")
    base_href = BASE_RE.search(html).group(1)
    hrefs = HREF_RE.findall(html)

    missing = []
    for href in hrefs:
        if href == base_href:
            continue
        if href.startswith(("http://", "https://", "#", "mailto:", "javascript:", "data:")):
            continue
        resolved = _resolve_local_href(base_href, href)
        if not resolved.exists():
            missing.append(href)

    assert not missing, f"missing local targets from root index: {missing}"


def test_root_index_exposes_expected_course_library_markers() -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")

    expected_markers = [
        "Synthesis Course Collection",
        "26 interactive courses",
        "synthesis-course.html",
        "meta-analysis-methods-course.html",
        "truthcert-course.html",
        "dta-course-when-the-test-lies-v4.html",
        "index-ar.html",
        "index-zh.html",
    ]
    for marker in expected_markers:
        assert marker in html
