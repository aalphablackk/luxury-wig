"""Local-only customer account checks using Firebase emulators and Chromium."""
import os
from uuid import uuid4
from playwright.sync_api import sync_playwright

assert os.environ.get("GCLOUD_PROJECT") == "demo-bceehairluxe"
URL = "http://127.0.0.1:5000/catalogue.html?emulator=1"


def new_page(browser):
    page = browser.new_page(reduced_motion="reduce", viewport={"width": 360, "height": 780})
    page.set_default_timeout(15000)
    page.goto(URL)
    page.get_by_text("Guest bag and wishlist saved.", exact=True).wait_for()
    return page


def add_item(page):
    page.locator(".view").first.click()
    page.click("#add")
    page.keyboard.press("Escape")
    page.get_by_text("Guest bag and wishlist saved.", exact=True).wait_for()


def uid(page):
    return page.evaluate("firebase.apps[0].auth().currentUser.uid")


def counts(page):
    return (page.text_content("#bagCount"), page.text_content("#savedCount"))


def enter_account(page, email, password, label):
    page.click("#hamburger")
    page.click("#account")
    if label == "Create account":
        page.click("#changeMode")
    page.fill("#customerEmail", email)
    page.fill("#customerPassword", password)
    page.get_by_role("button", name=label, exact=True).click()
    page.get_by_text("Account bag and wishlist restored.", exact=True).wait_for()


def check_email(browser):
    email = uuid4().hex + "@example.test"
    password = "A1!a" + uuid4().hex
    first = new_page(browser)
    add_item(first)
    account_uid = uid(first)
    enter_account(first, email, password, "Create account")
    assert uid(first) == account_uid and counts(first) == ("1", "")
    print("PASS email registration retains guest UID and bag")

    duplicate = new_page(browser)
    original_guest = uid(duplicate)
    duplicate.click("#hamburger")
    duplicate.click("#account")
    duplicate.click("#changeMode")
    duplicate.fill("#customerEmail", "wrong@host")
    duplicate.fill("#customerPassword", "abc")
    duplicate.click("#submitAccount")
    duplicate.get_by_text("Enter a complete domain", exact=False).wait_for()
    assert duplicate.locator("#passwordChecks .met").count() == 1
    duplicate.fill("#customerEmail", "  " + email.upper() + "  ")
    duplicate.fill("#customerPassword", "Aa1!bc")
    assert duplicate.locator("#passwordChecks .met").count() == 5
    duplicate.click("#submitAccount")
    duplicate.get_by_text("This email is already registered", exact=False).wait_for()
    assert uid(duplicate) == original_guest
    print("PASS field messages, six-character boundary and duplicate email rejection")
    duplicate.close()

    second = new_page(browser)
    add_item(second)
    second.locator(".favourite").first.click()
    second.get_by_text("Guest bag and wishlist saved.", exact=True).wait_for()
    source = second.evaluate("({uid: firebase.apps[0].auth().currentUser.uid, bag, saved})")
    enter_account(second, email, password, "Sign in")
    assert uid(second) == account_uid and counts(second) == ("2", "1")
    # Simulate a lost acknowledgement. The receipt should stop a duplicate import.
    second.evaluate("source => localStorage.setItem(importKey(firebase.apps[0].auth().currentUser.uid), JSON.stringify(source))", source)
    second.reload()
    second.get_by_text("Account bag and wishlist restored.", exact=True).wait_for()
    assert counts(second) == ("2", "1")
    print("PASS second browser, merge and retry without double counting")

    second.click("#hamburger")
    second.click("#account")
    second.click("#signOutCustomer")
    second.click(".confirmation[open] .primary")
    second.locator('#account:not([hidden])').filter(has_text='Log in').wait_for(state="attached")
    assert uid(second) != account_uid and counts(second) == ("", "")
    second.click("#hamburger")
    second.click("#account")
    second.fill("#customerEmail", email)
    second.click("#resetPassword")
    second.get_by_text("If the account exists", exact=False).wait_for()
    print("PASS sign out and password reset request")


def check_google(browser):
    page = new_page(browser)
    add_item(page)
    original = uid(page)
    # Replace just the provider popup. Firebase Auth still processes the demo credential.
    page.evaluate("""() => {
      const user = firebase.apps[0].auth().currentUser;
      user.linkWithPopup = async () => { throw {code: 'auth/popup-closed-by-user'}; };
    }""")
    page.click("#hamburger")
    page.click("#account")
    page.click("#googleLogin")
    page.get_by_text("Sign-in cancelled.", exact=False).wait_for()
    assert uid(page) == original and counts(page) == ("1", "")
    page.evaluate("""() => {
      const user = firebase.apps[0].auth().currentUser;
      const claims = {sub: 'demo-google', email: 'demo-google@example.test', email_verified: true};
      user.linkWithPopup = () => user.linkWithCredential(
        firebase.auth.GoogleAuthProvider.credential(JSON.stringify(claims)));
    }""")
    page.click("#googleLogin")
    page.get_by_text("Account bag and wishlist restored.", exact=True).wait_for()
    assert uid(page) == original and counts(page) == ("1", "")
    print("PASS simulated Google cancellation and linking")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    check_email(browser)
    check_google(browser)
    browser.close()
