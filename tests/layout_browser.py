"""Run with Python and Playwright. Only local files and simulated responses are used."""
import http.server
import os
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / "public"


class ShopFiles(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *args):
        pass


def check_width(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url


def check_socials(page):
    assert page.is_hidden("#socials")
    page.evaluate("""renderSocialLinks({
        instagram: 'https://instagram.com/shop',
        tiktok: 'https://tiktok.com/@shop',
        facebook: 'https://facebook.com/shop'
    })""")
    for name in ["Instagram", "TikTok", "Facebook"]:
        link = page.get_by_role("link", name=name, exact=True)
        assert link.bounding_box()["width"] >= 44
        assert link.locator("img").evaluate("image => image.decode().then(() => image.naturalWidth > 0)")
    check_width(page)


def check_storefront(page, base):
    page.goto(base)
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    assert page.evaluate("document.activeElement.id === 'main'")
    assert page.locator(".reverse[src]").count() == 0
    page.click("#back")
    assert page.locator(".reverse[src]").count() == 1
    page.click("#front")
    page.click('[data-action="current"]')
    page.locator("#lengthChoices button").first.click()
    page.click("#add")
    check_width(page)
    page.click('[data-action="order"]')
    assert "Body Wave" in page.input_value("#message")
    page.keyboard.press("Escape")
    check_socials(page)

    page.goto(base + "catalogue.html")
    page.fill("#find", "nothingmatches")
    assert page.is_visible("#empty")
    page.click("#reset")
    assert page.locator(".view").count() == 8
    check_socials(page)


def check_dashboard(page, base):
    # Mock only the local demo endpoints. Never use a real account.
    page.route("http://127.0.0.1:9099/**", lambda route: route.fulfill(
        json={"localId": "example", "idToken": "demo"}))

    def database(route):
        if route.request.url.endswith("/access/owner"):
            route.fulfill(json={"fields": {
                "uid": {"stringValue": "example"}, "active": {"booleanValue": True}
            }})
        else:
            route.fulfill(status=404, json={})

    page.route("http://127.0.0.1:8080/**", database)
    page.goto(base + "admin.html")
    check_width(page)
    page.fill("#adminEmail", "shop@example.test")
    page.fill("#adminPassword", "Test1!")
    page.click("#login button")
    page.click("#newItem")
    page.wait_for_selector("#itemForm")
    check_width(page)
    page.unroute("http://127.0.0.1:8080/**")


def check_stock_failure(page, base):
    page.route("http://127.0.0.1:8080/**", lambda route: route.fulfill(status=503))
    page.goto(base + "catalogue.html?emulator=1")
    page.wait_for_selector("#retryStock")
    assert page.is_hidden("#empty")
    assert page.locator(".view").count() == 0
    assert not page.locator("#main").evaluate("main => main.inert")
    page.click("#retryStock")
    page.wait_for_selector("#retryStock")


with http.server.ThreadingHTTPServer(("127.0.0.1", 0), ShopFiles) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as runner:
        browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for width in [320, 390, 768, 1024, 1440]:
            errors = []
            page = browser.new_page(viewport={"width": width, "height": 820}, reduced_motion="reduce")
            page.set_default_timeout(5000)
            page.on("pageerror", lambda error: errors.append(str(error)))
            check_storefront(page, base)
            check_dashboard(page, base)
            check_stock_failure(page, base)
            assert not errors, errors
            page.close()
            print("PASS shop, catalogue, owner editor, icons and retry at", width, flush=True)
        browser.close()
    server.shutdown()
