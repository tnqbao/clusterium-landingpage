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
    assert not page.get_by_text("Trusted by", exact=False).count()
    expect(page.locator("header .github-link svg path")).to_have_count(1)
    assert page.locator("header .github-link").get_attribute("href") == "https://github.com/tnqbao/clusterium"
    page.locator(".hero-map canvas").wait_for(timeout=30000)
    page.locator(".city-timeline").get_by_role("button", name="Running", exact=True).click()
    page.locator(".play-scenario").click()
    expect(page.locator(".city-timeline button[aria-current=step]")).to_have_text("Crash", timeout=12000)
    page.locator(".play-scenario").click()
    expect(page.locator(".play-scenario")).to_contain_text("Play")
    expect(page.locator(".city-health")).to_have_text("CrashLoopBackOff")
    page.wait_for_timeout(3300)
    expect(page.locator(".city-timeline button[aria-current=step]")).to_have_text("Crash")
    page.locator(".city-timeline").get_by_role("button", name="Pending", exact=True).click()
    expect(page.locator(".city-health")).to_have_text("Pending")
    expect(page.locator(".city-inspect strong")).to_have_text("api-v2")
    page.locator(".city-timeline").get_by_role("button", name="Ready", exact=True).click()
    expect(page.locator(".ready-count")).to_have_text("6/6")
    page.locator(".city-timeline").get_by_role("button", name="Running", exact=True).click()
    expect(page.locator(".city-health")).to_have_text("Healthy")
    assert len(model_loads) >= 4, model_loads
    page.locator("#features .feature-grid").scroll_into_view_if_needed()
    expect(page.locator("#features .feature-1")).to_have_attribute("data-entered", "true")
    page.locator(".architecture").scroll_into_view_if_needed()
    expect(page.locator(".architecture")).to_have_attribute("data-entered", "true")
    assert page.locator(".architecture-connector i").first.evaluate("(e) => getComputedStyle(e).animationName") == "connector-flow"
    page.wait_for_timeout(700)
    page.locator("#features .feature-1").hover()
    page.wait_for_timeout(300)
    assert page.locator("#features .feature-1").evaluate("(e) => getComputedStyle(e).transform") != "none"
    reduced = browser.new_context(reduced_motion="reduce")
    reduced_page = reduced.new_page()
    reduced_page.goto(BASE, wait_until="networkidle")
    expect(reduced_page.locator(".hero-city-poster img")).to_be_visible()
    expect(reduced_page.locator(".hero-map canvas")).to_have_count(0)
    expect(reduced_page.locator(".play-scenario")).to_be_disabled()
    reduced_page.locator("#features .feature-grid").scroll_into_view_if_needed()
    assert not reduced_page.locator("#features .feature-1").get_attribute("data-entered")
    expect(reduced_page.get_by_role("heading", name="Nodes and namespaces")).to_be_visible()
    reduced.close()
    fallback = browser.new_context(java_script_enabled=False)
    fallback_page = fallback.new_page()
    fallback_page.goto(BASE)
    expect(fallback_page.locator(".hero-city-poster img")).to_be_visible()
    expect(fallback_page.get_by_role("heading", name="Nodes and namespaces")).to_be_visible()
    fallback.close()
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
    page.wait_for_timeout(700)
    screenshot_dir = os.environ.get("SCREENSHOT_DIR")
    if screenshot_dir:
        path = Path(screenshot_dir); path.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(path / "landing.png"), full_page=True)
    model_loads.clear()
    page.get_by_role("link", name="Try interactive demo").click()
    expect(page.get_by_role("heading", level=1)).to_contain_text("sample cluster")
    page.locator(".demo-canvas canvas").wait_for(timeout=30000)
    page.wait_for_function("document.querySelector('.demo-canvas canvas').width > 100")
    expect(page.locator(".inspector-list button")).to_have_count(8)
    page.wait_for_timeout(1800)
    assert model_loads, model_loads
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
