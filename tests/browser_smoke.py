"""Browser regression for the exported Next.js site; no cluster connection."""
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("SITE_URL", "http://127.0.0.1:4173/")
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, permissions=["clipboard-read", "clipboard-write"])
    page = context.new_page()
    errors, failed, external, model_loads, sockets = [], [], [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda req: failed.append((req.url, req.failure)))
    page.on("request", lambda req: external.append(req.url) if urlsplit(req.url).scheme in ("http", "https") and urlsplit(req.url).netloc != urlsplit(BASE).netloc else None)
    page.on("response", lambda resp: model_loads.append(resp.url) if "/models/" in resp.url and resp.ok else None)
    page.on("websocket", lambda ws: sockets.append(ws.url))
    page.goto(BASE, wait_until="networkidle")
    expect(page.get_by_role("heading", level=1)).to_contain_text("Kubernetes")
    assert page.locator(".product-frame img").evaluate("(img) => img.complete && img.naturalWidth === 2112")
    assert not model_loads, "Landing page unexpectedly loaded WebGL models"
    assert not page.get_by_text("Trusted by", exact=False).count()
    page.get_by_role("button", name="YAML", exact=True).click()
    expect(page.locator(".command code").nth(1)).to_contain_text("/install.yaml")
    page.get_by_role("button", name="Copy command").nth(1).click()
    assert page.evaluate("navigator.clipboard.readText()").endswith("/install.yaml")
    page.get_by_role("button", name="Argo CD", exact=True).click()
    expect(page.locator(".command code").nth(1)).to_contain_text("argocd app sync clusterium")
    video = page.locator("video")
    video.evaluate("(v) => { v.muted = true; return v.play(); }")
    page.wait_for_function("document.querySelector('video').currentTime > 0.15")
    assert abs(video.evaluate("(v) => v.duration")-13) < .2
    video.evaluate("(v) => v.pause()")
    for width in (1440, 1024, 768, 390, 320):
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Home overflow at {width}"
    page.set_viewport_size({"width": 1440, "height": 1000})
    page.evaluate("scrollTo(0, 0)")
    screenshot_dir = os.environ.get("SCREENSHOT_DIR")
    if screenshot_dir:
        path = Path(screenshot_dir); path.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(path / "landing.png"), full_page=True)
    page.get_by_role("link", name="Try interactive demo").click()
    expect(page.get_by_role("heading", level=1)).to_contain_text("sample cluster")
    page.locator(".demo-canvas canvas").wait_for(timeout=30000)
    page.wait_for_function("document.querySelector('.demo-canvas canvas').width > 100")
    expect(page.locator(".inspector-list button")).to_have_count(8)
    page.wait_for_timeout(1800)
    assert len(model_loads) >= 4, model_loads
    page.locator(".inspector-list").get_by_role("button", name="api-v1 Running").click()
    expect(page.locator(".demo-inspector h2")).to_have_text("api-v1")
    page.get_by_role("button", name="Next stage").click()
    expect(page.locator(".demo-inspector dd.crash-text")).to_have_text("CrashLoopBackOff")
    page.get_by_role("button", name="Next stage").click()
    expect(page.locator(".demo-inspector h2")).to_have_text("api-v2")
    expect(page.locator(".demo-inspector dl")).to_contain_text("Unscheduled")
    page.get_by_role("button", name="Next stage").click()
    expect(page.locator(".demo-inspector dl")).to_contain_text("worker-east")
    page.get_by_label("Namespace", exact=True).select_option("storefront")
    expect(page.locator(".inspector-list button")).to_have_count(6)
    page.get_by_label("Group by").select_option("namespace")
    page.get_by_label("Models").select_option("simple")
    page.get_by_role("button", name="Reset", exact=True).click()
    expect(page.locator(".demo-scenario h3")).to_have_text("Healthy")
    expect(page.locator(".inspector-list button")).to_have_count(8)
    if screenshot_dir:
        page.wait_for_timeout(1200)
        page.screenshot(path=str(path / "demo.png"))
    for width in (1440, 1024, 768, 390, 320):
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Demo overflow at {width}"
    assert not errors, errors
    assert not external, external
    assert not sockets, sockets
    assert not [f for f in failed if not (f[0].endswith("/rollout.mp4") and f[1] == "net::ERR_ABORTED")], failed
    browser.close()
print("PASS: static export, local video, copy, install methods, responsive, real WebGL, GLB loads, Pod simulation, filters, no external API or WebSocket.")
