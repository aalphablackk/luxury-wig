// Adapted from the Atlas example. One floating panel changes size for each menu.
const nav = byId('nav');
const drop = byId('drop');
const hamburger = byId('hamburger');
const triggers = nav.querySelectorAll('[data-menu]');
let openButton = null;
let closeTimer;

function closeDropdown() {
    clearTimeout(closeTimer);
    if (openButton) openButton.setAttribute('aria-expanded', 'false');
    openButton = null;
    drop.hidden = true;
}

function closeMenus() {
    closeDropdown();
    nav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
}

function openMenu(button) {
    clearTimeout(closeTimer);
    if (openButton === button) return;
    openButton = button;
    triggers.forEach(trigger => {
        trigger.setAttribute('aria-expanded', trigger === button);
        byId(trigger.dataset.menu).hidden = trigger !== button;
    });
    drop.hidden = false;
    const panel = byId(button.dataset.menu);
    const box = button.getBoundingClientRect();
    // Keep both ends of the panel on the screen.
    let left = box.left + (box.width - panel.offsetWidth) / 2;
    const rightLimit = document.documentElement.clientWidth - panel.offsetWidth - 12;
    drop.style.left = Math.max(12, Math.min(left, rightLimit)) + 'px';
    drop.style.width = panel.offsetWidth + 'px';
    drop.style.height = panel.offsetHeight + 'px';
}

triggers.forEach(button => {
    button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') openMenu(button);
    });
    button.addEventListener('click', event => {
        // A mouse may have opened this already by hovering.
        if (openButton === button && (event.detail === 0 || event.pointerType === 'touch')) {
            closeDropdown();
        } else {
            openMenu(button);
        }
    });
    button.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            openMenu(button);
            byId(button.dataset.menu).querySelector('button').focus();
        }
    });
});

hamburger.onclick = function () {
    const visible = nav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', visible);
    closeDropdown();
    if (visible) openMenu(triggers[0]);
};

nav.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') closeTimer = setTimeout(closeDropdown, 200);
});
nav.addEventListener('pointerenter', () => clearTimeout(closeTimer));
nav.querySelector('a').onpointerenter = closeDropdown;
nav.querySelector('a').onclick = closeMenus;
document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target) && !hamburger.contains(event.target)) closeMenus();
});
document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && event.target !== hamburger) closeMenus();
});
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (nav.classList.contains('open')) hamburger.focus();
    else if (openButton) openButton.focus();
    closeMenus();
});
window.addEventListener('resize', closeMenus);

// Preview a hairstyle by hovering over or tabbing to its name.
featured.forEach((wig, i) => {
    const button = document.createElement('button');
    button.textContent = wig.name;
    button.onfocus = button.onpointerenter = function () {
        byId('navPhoto').src = photo(wig, false);
    };
    button.onclick = function () {
        if (!byId('rail')) {
            showProduct(wig);
            return;
        }
        choose(i);
        closeMenus();
        byId('print' + i).focus({preventScroll:true});
        byId('hero').scrollIntoView({ block: 'nearest' });
    };
    byId('styleLinks').appendChild(button);
});
const shopLink = document.createElement('a');
shopLink.href = 'catalogue.html';
shopLink.textContent = 'All wigs';
shopLink.onclick = closeMenus;
byId('styleLinks').appendChild(shopLink);
