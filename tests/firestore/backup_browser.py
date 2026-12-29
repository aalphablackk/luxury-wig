"""Exercise backup and restore in a fresh demo project only."""
import json
import os
from subprocess import check_output
from tempfile import TemporaryDirectory
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

assert os.environ["GCLOUD_PROJECT"] == "demo-bceehairluxe"
base = "http://127.0.0.1:5000/admin"


def account(seat):
    lines = check_output(["node", "tests/firestore/admin-demo.js", seat], text=True).splitlines()
    return [line.split()[-1] for line in lines[-2:]]


def login(page, credentials):
    page.goto(base)
    page.fill("#adminEmail", credentials[0])
    page.fill("#adminPassword", credentials[1])
    page.click("#login button")
    page.wait_for_selector("#newItem:enabled")


def download(page, button):
    with page.expect_download() as result:
        page.click(button)
    file = Path(folder) / result.value.suggested_filename
    result.value.save_as(file)
    return file


def confirm(page):
    page.click(".confirmation[open] .primary")


def branding(page, name):
    page.fill('#profile [name=name]', name)
    page.click('#profile .primary')
    confirm(page)
    page.get_by_text("Storefront updated", exact=True).wait_for()
    confirm(page)


def preview(page, file):
    page.set_input_files("#backupFile", file)
    page.click("#previewBackup")
    page.wait_for_selector("#backupSummary")


def authorize(page, password):
    page.fill("#restorePassword", password)
    page.click("#restoreForm button")


with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    owner = account("owner")
    editor = account("admin")
    page = browser.new_page(viewport={"width": 360, "height": 800})
    other = browser.new_page()
    errors = []
    for tab in [page, other]:
        tab.set_default_timeout(10000)
        tab.on("pageerror", lambda e: errors.append(str(e)))

    login(other, editor)
    assert other.is_hidden("#backups")
    assert other.evaluate("""async () => {
        try {
            await captureShop(token, "unassigned");
            return false;
        } catch (error) {
            return error.message.includes("owner access");
        }
    }""")
    login(page, owner)
    expect(page.locator("#backupReminder")).to_contain_text("Weekly")
    # Simulate the browser deadline without holding CI open for 70 seconds.
    page.evaluate("""() => {
        window.realFetch = window.fetch;
        window.attempts = 0;
        window.fetch = async (url, options) => {
            if (String(url).endsWith(":batchGet") && ++window.attempts <= 3) {
                throw new DOMException("signal timed out", "TimeoutError");
            }
            return window.realFetch(url, options);
        };
    }""")
    page.click("#downloadBackup")
    expect(page.locator("#backupStatus")).to_contain_text("after two attempts")
    expect(page.locator("#backupReminder")).to_contain_text("Weekly")
    assert page.evaluate("window.attempts") == 2
    initial = download(page, "#downloadBackup")
    assert page.evaluate("window.attempts") == 4
    page.evaluate("() => { window.fetch = window.realFetch; }")
    print("PASS timeout recovery, retry limit and unchanged reminder on failure", flush=True)
    original = json.loads(initial.read_text())
    assert len(original["published"]) == 8 and original["whatsapp"] == ""
    assert owner[0] not in initial.read_text() and owner[1] not in initial.read_text()
    expect(page.locator("#backupReminder")).to_contain_text("Last download")
    print("PASS owner-only export, first-use defaults and weekly reminder", flush=True)

    branding(page, "Backup shop")
    page.fill("#settings input", "+12025550123")
    page.click("#settings .primary")
    confirm(page)
    page.get_by_text("Number saved", exact=True).wait_for()
    confirm(page)
    page.click('[aria-label="Edit Sleek Bob"]')
    page.uncheck("#itemForm [name=published]")
    page.click("#itemForm .primary")
    confirm(page)
    page.get_by_text("Inventory saved", exact=True).wait_for()
    confirm(page)
    backup = download(page, "#downloadBackup")
    data = json.loads(backup.read_text())
    assert data["drafts"][0]["id"] == "bob" and len(data["published"]) == 7
    assert data["branding"]["name"] == "Backup shop" and data["whatsapp"] == "12025550123"
    page.click("#restorePanel summary")
    bad = Path(folder) / "invalid.json"
    invalid_stock = json.loads(backup.read_text())["published"]
    invalid_stock[0]["variants"][0]["stock"] = -1
    for change in [{"published": invalid_stock}, {"project": "different"}, {"whatsapp": "not a number"}, {"users": []},
                   {"published": data["drafts"]}, {"branding": {}}, {"drafts": [None]}]:
        bad.write_text(json.dumps({**data, **change}))
        page.set_input_files("#backupFile", bad)
        page.click("#previewBackup")
        page.wait_for_selector("#backups:not([inert])")
        assert page.is_hidden("#backupPreview")
        assert page.inner_text("#backupStatus")
    print("PASS file scope, invalid data, wrong project and publication validation", flush=True)

    preview(page, initial)
    safety = download(page, "#safetyDownload")
    page.set_input_files("#safetyFile", initial)
    authorize(page, owner[1])
    expect(page.locator("#backupStatus")).to_contain_text("matching")
    page.set_input_files("#safetyFile", safety)
    authorize(page, "Incorrect1!")
    expect(page.locator("#backupStatus")).to_contain_text("verification failed")
    authorize(page, owner[1])
    page.click(".confirmation[open] [value=cancel]")
    expect(page.locator("#backupStatus")).to_contain_text("cancelled")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print("PASS safety copy check, password verification, cancellation and mobile layout", flush=True)

    branding(other, "Newer shop")
    authorize(page, owner[1])
    confirm(page)
    expect(page.locator("#backupStatus")).to_contain_text("rejected")
    unchanged = json.loads(download(page, "#downloadBackup").read_text())
    assert unchanged["branding"]["name"] == "Newer shop"
    assert unchanged["whatsapp"] == "12025550123" and len(unchanged["drafts"]) == 1
    print("PASS concurrent changes reject the entire restore", flush=True)

    for source in [initial, safety]:
        preview(page, source)
        rollback = download(page, "#safetyDownload")
        page.set_input_files("#safetyFile", rollback)
        authorize(page, owner[1])
        confirm(page)
        expect(page.locator("#status")).to_contain_text("Shop restored")
        assert page.is_hidden("#backups") and not page.inner_text("#backupContents")
        login(page, owner)
        restored = json.loads(download(page, "#downloadBackup").read_text())
        expected = json.loads(source.read_text())
        for key in ["published", "drafts", "branding", "whatsapp"]:
            assert restored[key] == expected[key], key
        page.click("#restorePanel summary")
    assert not errors, errors
    print("PASS full restore and rollback using the automatic safety copy", flush=True)
    browser.close()
