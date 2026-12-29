"""Run on fresh local emulators only. Creates a temporary owner and tests inventory and navigation."""
from playwright.sync_api import sync_playwright
from subprocess import check_output
from os import environ
assert environ.get('GCLOUD_PROJECT') == 'demo-bceehairluxe'
credentials = check_output(['node', 'tests/firestore/admin-demo.js'], text=True).splitlines()
email, password = [x.split()[-1] for x in credentials[-2:]]
url = 'http://127.0.0.1:5000/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=environ.get('CHROMIUM_PATH'))
    a = b.new_context(viewport={'width': 360, 'height': 800}).new_page()
    v = b.new_page(viewport={'width': 390, 'height': 800})
    errors = []
    for p in [a, v]:
        p.set_default_timeout(9000)
        p.on('pageerror', lambda e: errors.append(str(e)))

    def login(a):
        a.goto(url + 'admin')
        a.fill('#login [name=email]', email)
        a.fill('#login [name=password]', password)
        a.click('#login button')
        a.wait_for_selector('.stockRow')
    login(a)
    assert a.inner_text('#total') == '8'
    other = b.new_page()
    login(other)
    a.click('#newItem')
    for k, val in dict(name='Test curls', texture='Curly', lace='Full', detail='Hand tied', colour='Auburn', length='16', price='87000', stock='5').items():
        a.fill('#itemForm [name=' + k + ']', val)
    a.select_option('#itemForm [name=picture]', 'bob')
    assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')

    def save():
        a.click('#itemForm .primary')
        a.click('.confirmation[open] .primary')
        a.get_by_text('Inventory saved', exact=True).wait_for()
        a.click('.confirmation[open] .primary')
    save()
    assert a.inner_text('#total') == '8'
    other.click('[aria-label="Edit Sleek Bob"]')
    other.click('#itemForm .primary')
    other.click('.confirmation[open] .primary')
    other.get_by_text('Save unconfirmed', exact=True).wait_for()
    other.close()
    print('PASS stale dashboard write rejected')
    v.goto(url + 'catalogue.html?emulator=1')
    v.wait_for_selector('.view')
    assert 'Test curls' not in v.inner_text('body')
    print('PASS create draft', flush=True)

    def edit():
        a.click('[aria-label="Edit Test curls"]')
    edit()
    a.check('[name=published]')
    save()
    assert a.inner_text('#total') == '9'
    v.reload()
    v.wait_for_selector('.view')
    v.fill('#find', 'Test curls')
    v.locator('.view').first.click()
    v.click('#add')
    v.get_by_text('Preview WhatsApp order', exact=True).click()
    assert '87,000' in v.input_value('#message')
    print('PASS publish, cart', flush=True)
    edit()
    a.fill('#itemForm [name=stock]', '0')
    save()
    v.click('#whatsapp')
    v.get_by_text('The catalogue changed', exact=False).wait_for()
    print('PASS stale order blocked', flush=True)
    edit()
    a.uncheck('[name=published]')
    save()
    edit()
    a.click('#deleteItem')
    a.click('.confirmation[open] .primary')
    a.get_by_text('Inventory saved', exact=True).wait_for()
    a.click('.confirmation[open] .primary')
    login(a)
    assert a.locator('.stockRow').count() == 8
    print('PASS unpublish, delete, reload', flush=True)
    shop = a.context.new_page()
    shop.goto(url + '?emulator=1')
    shop.click('#hamburger')
    shop.wait_for_selector('#account')
    assert shop.locator('#adminLink').count() == 0
    assert shop.is_hidden('#navLogout')
    shop.click('#account')
    shop.click('#changeMode')
    shop.fill('#customerEmail', 'customer-role-test@example.test')
    shop.fill('#customerPassword', 'Aa1!' + password)
    shop.get_by_role('button', name='Create account').click()
    shop.locator('#account:not([hidden])').filter(has_text='My account').wait_for(state="attached")
    shop.click('#hamburger')
    shop.wait_for_selector('#navLogout')
    assert shop.locator('#adminLink').count() == 0
    assert a.is_visible('#settings')
    assert a.is_visible('#dashboardLabel')
    a.click('#logout')
    assert a.is_hidden('#dashboardLabel')
    a.fill('#login [name=email]', 'customer-role-test@example.test')
    a.fill('#login [name=password]', 'Aa1!' + password)
    a.click('#login button')
    a.get_by_text('Could not verify dashboard access', exact=False).wait_for()
    assert all(a.is_hidden(selector) for selector in ['#dashboardLabel', '#stockPanel', '#overview', '#settings', '#editor'])
    print('PASS direct dashboard sign-in denied to customer', flush=True)
    print('PASS guest and customer have no shortcut with an open owner tab', flush=True)
    v.goto(url + 'catalogue.html?emulator=1')
    v.click('#hamburger')
    v.click('#account')
    v.fill('#customerEmail', email)
    v.fill('#customerPassword', password)
    v.click('#accountForm .primary')
    v.locator('#account:not([hidden])').filter(has_text='My account').wait_for(state="attached")
    v.click('#hamburger')
    v.wait_for_selector('#adminLink')
    v.click('#navLogout')
    v.click('.confirmation[open] .primary')
    v.locator('#account:not([hidden])').filter(has_text='Log in').wait_for(state="attached")
    assert v.locator('#adminLink').count() == 0
    assert not errors, errors
    print('PASS nav login role and logout', flush=True)

    credentials = check_output(['node', 'tests/firestore/admin-demo.js', 'admin'], text=True).splitlines()
    email, password = [x.split()[-1] for x in credentials[-2:]]
    v.click('#hamburger')
    v.click('#account')
    v.fill('#customerEmail', email)
    v.fill('#customerPassword', password)
    v.click('#accountForm .primary')
    v.locator('#account:not([hidden])').filter(has_text='My account').wait_for(state="attached")
    v.click('#hamburger')
    v.wait_for_selector('#adminLink')
    login(a)
    assert a.locator('#settings input').is_editable() is False
    assert a.is_hidden('#settings .primary') and a.is_hidden('#disable')
    a.fill('#profile [name=name]', 'Updated by administrator')
    a.click('#profile .primary')
    a.click('.confirmation[open] .primary')
    a.get_by_text('Storefront updated', exact=True).wait_for()
    a.click('.confirmation[open] .primary')
    a.click('#newItem')
    for field, value in dict(name='Admin draft', texture='Curly', lace='Full', detail='Test',
                             colour='Black', length='16', price='87000', stock='5').items():
        a.fill('#itemForm [name=' + field + ']', value)
    a.select_option('#itemForm [name=picture]', 'bob')
    save()
    login(a)
    a.wait_for_selector('[aria-label="Edit Admin draft"]')
    a.get_by_role('heading', name='Updated by administrator').wait_for()
    print('PASS admin saves branding and a new draft with read-only checkout', flush=True)
    response = v.request.patch(
        'http://127.0.0.1:8080/v1/projects/demo-bceehairluxe/databases/(default)/documents/access/admin?updateMask.fieldPaths=active',
        headers={'Authorization': 'Bearer owner'}, data={'fields': {'active': {'booleanValue': False}}})
    assert response.ok
    v.wait_for_selector('#adminLink', state='detached')
    print('PASS active second admin and revocation without reload')
