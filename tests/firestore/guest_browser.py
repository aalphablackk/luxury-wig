"""Optional Chromium checks. Run inside the Auth, Hosting and Firestore emulators."""
import os
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:5000/"
assert os.environ.get("GCLOUD_PROJECT") == "demo-bceehairluxe"


def open_shop(context, path):
    page = context.new_page()
    page.set_default_timeout(15000)
    page.goto(BASE + path)
    page.wait_for_selector(".product", state="attached")
    return page


def wait_for_save(page):
    page.get_by_text("Guest bag and wishlist saved.", exact=True).wait_for()


def counts(page):
    return (page.text_content("#bagCount"), page.text_content("#savedCount"))


def guest_id(page):
    return page.evaluate("firebase.apps[0].auth().currentUser.uid")


def check_guests(browser):
    guest = browser.new_context(reduced_motion="reduce")
    page = open_shop(guest, "catalogue.html")
    page.locator(".favourite").first.click()
    page.locator(".view").first.click()
    page.click("#add")
    page.close()

    page = open_shop(guest, "catalogue.html?emulator=1")
    wait_for_save(page)
    assert counts(page) == ("1", "1")
    uid = guest_id(page)
    # Remove only the test profile's shopping cache. Keep its Firebase identity.
    page.evaluate("""Object.keys(localStorage)
        .filter(key => key.endsWith('-bag') || key.endsWith('-saved'))
        .forEach(key => localStorage.removeItem(key))""")
    page.close()

    page = open_shop(guest, "index.html?emulator=1")
    assert counts(page) == ("1", "1") and guest_id(page) == uid
    print("PASS earlier selections imported and recovered from Firestore")

    other = open_shop(browser.new_context(), "catalogue.html?emulator=1")
    wait_for_save(other)
    assert counts(other) == ("", "") and guest_id(other) != uid
    print("PASS separate shopper starts with empty lists")

    page.bring_to_front()
    guest.set_offline(True)
    page.get_by_text("Offline.", exact=False).wait_for()
    page.locator(".favourite[aria-pressed=false]").first.click()
    assert counts(page) == ("1", "2")
    guest.set_offline(False)
    wait_for_save(page)
    page.reload()
    page.wait_for_selector(".product", state="attached")
    assert counts(page) == ("1", "2")
    print("PASS offline edit, reconnect and reload")

    fallback = browser.new_context(reduced_motion="reduce")
    fallback.route("http://127.0.0.1:9099/**", lambda route: route.abort())
    page = open_shop(fallback, "catalogue.html?emulator=1")
    page.get_by_text("Account sync unavailable.", exact=False).wait_for()
    page.locator(".view").first.click()
    page.click("#add")
    page.get_by_text("Preview WhatsApp order", exact=True).click()
    assert page.input_value("#message") and page.is_visible("#copy")
    print("PASS unavailable guest authentication still allows a draft")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    check_guests(browser)
    browser.close()
