"""Fixture tests for the archive coverage audit; no network required.
Run: python -m unittest discover -s scripts -p 'test-public-archive-coverage.py'
"""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("coverage", Path(__file__).with_name("public-archive-coverage.py"))
coverage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(coverage)

class CoverageTests(unittest.TestCase):
    def test_observations_not_posts_and_missing_not_zero(self):
        u = "https://www.youtube.com/watch?v=abc"
        rows = [
            {"platform": "YouTube", "_canonical_url": u, "owned": True,
             "metrics": {"views": 12}, "metric_as_of": "2026-12-06",
             "metric_source": "provider", "verification": {"method": "oEmbed",
             "checked_at": "2026-12-06", "playback": "not tested"}},
            {"platform": "YouTube", "_canonical_url": u,
             "image": "https://example.com/cover.jpg", "metrics": {"views": 0}},
            {"platform": "Facebook", "_canonical_url": None, "archive_only": True,
             "metrics": {"views": False}, "metric_source": "provider",
             "metric_as_of": "2026-12-06"}
        ]
        result = coverage.audit(rows)
        self.assertEqual(result["observations"], 3)
        self.assertEqual(result["exact_normalized_url_groups"], 1)
        self.assertEqual(result["url_groups_with_multiple_observations"], 1)
        y = result["by_platform"]["YouTube"]
        self.assertEqual(y["dated_metric_observations"], 1)
        self.assertEqual(y["media_reference_present"], 1)
        self.assertEqual(y["ownership_unknown"], 1)
        self.assertNotIn("recorded_playback_claim", y)
        self.assertNotIn("dated_metric_observations", result["by_platform"]["Facebook"])
        self.assertEqual(result["by_platform"]["Facebook"]["source_url_missing"], 1)

    def test_no_personal_content_in_report(self):
        result = coverage.audit([{"platform": "Instagram", "title": "not in report",
            "_canonical_url": "https://example.com/private-identifier", "owned": False}])
        self.assertNotIn("private-identifier", str(result))
        self.assertNotIn("not in report", str(result))

if __name__ == "__main__":
    unittest.main()
