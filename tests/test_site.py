import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.tabs = []
        self.feed((ROOT / "index.html").read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        for attr in ("href", "src", "poster"):
            if attr in attrs:
                self.links.append(attrs[attr])
        if attrs.get("role") == "tab":
            self.tabs.append(attrs)


class SiteTests(unittest.TestCase):
    def setUp(self):
        self.doc = Document()

    def test_unique_ids_and_local_links(self):
        self.assertEqual(len(self.doc.ids), len(set(self.doc.ids)))
        for link in self.doc.links:
            with self.subTest(link=link):
                url = urlsplit(link)
                if url.scheme or url.netloc:
                    continue
                if url.path:
                    target = ROOT / url.path
                    self.assertTrue(target.exists(), target)
                if url.fragment:
                    self.assertIn(url.fragment, self.doc.ids)

    def test_install_tabs(self):
        self.assertEqual(len(self.doc.tabs), 3)
        self.assertEqual(sum(t["aria-selected"] == "true" for t in self.doc.tabs), 1)
        for tab in self.doc.tabs:
            self.assertIn(tab["aria-controls"], self.doc.ids)

    def test_release_assets_and_safe_defaults(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("agent.enabled=false --wait", html)
        self.assertIn("--address 127.0.0.1", html)
        self.assertIn("no built-in user authentication", html)
        for name in ("install.yaml", "application.yaml", "clusterium-1.0.0.tgz"):
            self.assertIn("/releases/download/v1.0.0/" + name, html)
        self.assertEqual((ROOT / "assets/rollout.mp4").stat().st_size, 991708)
        self.assertLess(sum(p.stat().st_size for p in (ROOT / "assets").iterdir()), 2_000_000)


if __name__ == "__main__":
    unittest.main()
