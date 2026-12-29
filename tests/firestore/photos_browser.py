"""Test the owner photo flow with local Firebase and a simulated Cloudinary picker."""
from os import environ
from subprocess import check_output
from playwright.sync_api import sync_playwright

assert environ.get("GCLOUD_PROJECT") == "demo-bceehairluxe"
credentials = check_output(["node", "tests/firestore/admin-demo.js"], text=True).splitlines()
email, password = [line.split()[-1] for line in credentials[-2:]]
base = "http://127.0.0.1:5000/"
photo = "https://res.cloudinary.com/test-shop/image/upload/v123/wigs/"
picker = """
window.cloudinary = {
  openMediaLibrary(config, callbacks) {
    if (config.cloud_name !== "test-shop" || config.multiple) throw new Error("Bad picker settings");
    const widget = {
      show() {
        callbacks.insertHandler({assets: [{resource_type: "image", secure_url: window.testPhoto}]});
      },
      hide() {}
    };
    widget.show();
    return widget;
  }
};
"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get("CHROMIUM_PATH"))
    context = browser.new_context(viewport={"width": 360, "height": 800}, reduced_motion="reduce")
    context.set_default_timeout(9000)
    context.route("https://media-library.cloudinary.com/global/all.js",
                  lambda route: route.fulfill(content_type="text/javascript", body=picker))
    context.route("https://res.cloudinary.com/**",
                  lambda route: route.fulfill(path="public/images/bob.webp", headers={"Access-Control-Allow-Origin": "*"}))
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base + "admin")
    page.fill("#login [name=email]", email)
    page.fill("#login [name=password]", password)
    page.click("#login button")
    page.click('[aria-label="Edit Sleek Bob"]')
    page.fill("#cloudName", "test-shop")
    front, back, variant = page.locator(".photoField").all()

    def select(field, filename):
        page.evaluate("value => window.testPhoto = value", photo + filename)
        field.get_by_text("Upload or choose").click()
        field.get_by_text("Ready").wait_for()

    def save():
        page.click("#itemForm .primary")
        page.click(".confirmation[open] .primary")
        page.get_by_text("Inventory saved", exact=True).wait_for()
        page.click(".confirmation[open] .primary")

    front.locator("input").fill("https://res.cloudinary.com.evil.test/test-shop/image/upload/demo.jpg")
    front.get_by_text("Use an original", exact=False).wait_for()
    page.click("#itemForm .primary")
    page.get_by_text("Check photo", exact=True).wait_for()
    page.click(".confirmation[open] .primary")
    select(front, "front.jpg")
    back.locator("input").fill(photo + "back.png")
    back.get_by_text("Ready").wait_for()
    select(variant, "option.webp")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    save()
    print("PASS invalid link blocked, picker, pasted link, previews and mobile layout")

    shop = context.new_page()
    shop.on("pageerror", lambda error: errors.append(str(error)))
    shop.goto(base + "index.html?emulator=1")
    shop.wait_for_selector("#print0", state="attached")
    assert "front.jpg" in shop.locator("#print0 img").first.get_attribute("src")
    shop.click("#dot0")
    shop.click("#back")
    assert "back.png" in shop.locator("#print0 img").last.get_attribute("src")
    shop.goto(base + "catalogue.html?emulator=1")
    card = shop.locator(".view").filter(has_text="Sleek Bob").first
    assert "option.webp" in card.locator("img").get_attribute("src")
    card.click()
    assert shop.is_hidden("#views")
    shop.click("#add")
    assert "option.webp" in shop.locator(".bag-row img").first.get_attribute("src")
    shop.get_by_text("Preview WhatsApp order", exact=True).click()
    assert "option.webp" in shop.eval_on_selector(".photo-actions a", "link => link.href")
    shop.check("#includeLinks")
    assert "option.webp" in shop.input_value("#message")
    print("PASS published front, back, variant, bag and WhatsApp preview")

    page.click('[aria-label="Edit Sleek Bob"]')
    variant.get_by_text("Remove").click()
    save()
    shop.reload()
    card.click()
    shop.get_by_role("button", name="Back", exact=True).click()
    assert "back.png" in shop.locator("#detailPhoto").get_attribute("src")
    assert not errors, errors
    print("PASS removing a variant override restores the product photos")
    browser.close()
