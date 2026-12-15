"""Run against a local HTTP server. Requires Python Playwright + Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("SITE_URL", "http://127.0.0.1:4173/")
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, permissions=["clipboard-read", "clipboard-write"])
    page = context.new_page()
    errors = []
    failures = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: failures.append((request.url, request.failure)))
    page.goto(BASE, wait_until="networkidle")
    expect(page.get_by_role("heading", level=1)).to_contain_text("Explore Kubernetes")
    assert page.locator(".product-shot").evaluate("(img) => img.complete && img.naturalWidth === 2112")
    expect(page.get_by_role("tab", name="Helm")).to_have_attribute("aria-selected", "true")
    expect(page.locator("#panel-helm")).to_be_visible()
    expect(page.locator("#panel-yaml")).to_be_hidden()
    page.get_by_role("tab", name="Kubernetes YAML").click()
    expect(page.locator("#panel-yaml")).to_be_visible()
    page.get_by_role("button", name="Copy Kubernetes install command").click()
    expect(page.get_by_role("button", name="Copy Kubernetes install command")).to_have_text("Copied")
    assert page.evaluate("navigator.clipboard.readText()").endswith("/install.yaml")
    page.get_by_role("tab", name="Kubernetes YAML").focus()
    page.keyboard.press("ArrowRight")
    expect(page.get_by_role("tab", name="Argo CD")).to_be_focused()
    expect(page.locator("#panel-argo")).to_be_visible()
    page.keyboard.press("Home")
    expect(page.locator("#panel-helm")).to_be_visible()
    video = page.locator("video")
    video.evaluate("(v) => { v.preload = 'metadata'; }")
    page.wait_for_function("document.querySelector('video').readyState >= 1")
    assert abs(video.evaluate("(v) => v.duration") - 13) < 0.2
    video.evaluate("(v) => { v.muted = true; return v.play(); }")
    page.wait_for_function("document.querySelector('video').currentTime > 0.15")
    video.evaluate("(v) => v.pause()")
    assert not errors, errors
    assert not [f for f in failures if not (f[0].endswith("/assets/rollout.mp4") and f[1] == "net::ERR_ABORTED")], failures
    assert video.evaluate("(v) => v.error === null")
    for width in (1440, 1024, 768, 390, 320):
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Horizontal overflow at {width}"
    page.set_viewport_size({"width": 1440, "height": 1000})
    page.evaluate("scrollTo(0, 0)")
    if os.environ.get("SCREENSHOT_DIR"):
        path = Path(os.environ["SCREENSHOT_DIR"])
        path.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(path / "desktop.png"))
        page.set_viewport_size({"width": 390, "height": 844})
        page.screenshot(path=str(path / "mobile.png"))
    no_js = browser.new_context(java_script_enabled=False)
    fallback = no_js.new_page()
    fallback.goto(BASE)
    for panel in ("helm", "yaml", "argo"):
        expect(fallback.locator("#panel-" + panel)).to_be_visible()
    browser.close()
print("Browser smoke passed: media, install tabs, keyboard, clipboard, five viewport widths and no-JS fallback.")
