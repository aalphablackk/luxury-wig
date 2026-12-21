// Small preview of the shopping flow. Only IDs are stored, never customer details.
const drawer = byId('drawer');
const inside = byId('inside');
function readIds(key) {
    try {
        const ids = JSON.parse(localStorage.getItem(key)) || [];
        return ids.filter(id => wigs.find(wig => wig.id === id));
    } catch {
        return [];
    }
}
let saved = readIds('luxury-saved');
let bag = readIds('luxury-bag');

function refreshCounts() {
    byId('savedCount').textContent = saved.length || '';
    byId('bagCount').textContent = bag.length || '';
}

function saveShop() {
    refreshCounts();
    try {
        localStorage.setItem('luxury-saved', JSON.stringify(saved));
        localStorage.setItem('luxury-bag', JSON.stringify(bag));
    } catch {
        // The controls still work for this visit if local storage is unavailable.
    }
}

function openDrawer(title, html) {
    if (byId('rail')) stopShow();
    closeMenus();
    byId('drawerTitle').textContent = title;
    inside.innerHTML = html;
    if (!drawer.open) drawer.showModal();
    drawer.scrollTop = 0;
    byId('drawerTitle').focus();
}

drawer.addEventListener('click', event => {
    if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) drawer.close();
});

function showProduct(wig, back = false) {
    const i = wigs.indexOf(wig);
    openDrawer(wig.name, `
        <img class="detailPhoto" id="detailPhoto" src="${photo(wig, back)}" alt="${wig.name} ${back ? 'back' : 'front'}">
        ${wig.hasBack ? `<div class="angles">
            <button aria-pressed="${!back}" onclick="detailView(${i}, false)">Front</button>
            <button aria-pressed="${back}" onclick="detailView(${i}, true)">Back</button>
        </div>` : ''}
        <p>${wig.detail}</p>
        <div class="row"><span>${description(wig)}</span><strong>${money(wig.price)}</strong></div>
        <button class="primary" onclick="addToBag(${i})">Add to bag</button>
        <button class="link" id="save" onclick="saveLook(${i})">${saveLabel(wig)}</button>
        <p class="note">Preview only · Sample prices and imagery</p>`);
}

function detailView(i, back) {
    byId('detailPhoto').src = photo(wigs[i], back);
    byId('detailPhoto').alt = wigs[i].name + (back ? ' back' : ' front');
    inside.querySelectorAll('.angles button').forEach((button, index) => {
        button.setAttribute('aria-pressed', index === Number(back));
    });
}

function saveLabel(wig) {
    return saved.includes(wig.id) ? 'Remove from wishlist' : 'Save to wishlist';
}
function saveLook(i) {
    const wig = wigs[i];
    if (saved.includes(wig.id)) saved = saved.filter(id => id !== wig.id);
    else saved.push(wig.id);
    saveShop();
    if (byId('save')) byId('save').textContent = saveLabel(wig);
    updateHearts();
}

function showList(group) {
    openDrawer(group, `
        ${group === 'Search' ? '<input type="search" id="query" aria-label="Search by style or colour" placeholder="Search by style or colour">' : ''}
        <div id="results" aria-live="polite"></div>`);
    function display() {
        let html = '';
        wigs.forEach((wig, i) => {
            if (group === 'Wishlist' && !saved.includes(wig.id)) return;
            if (group === 'Natural black' && wig.colour !== group) return;
            if (group === 'Warm tones' && wig.colour === 'Natural black') return;
            const words = (wig.name + ' ' + description(wig)).toLowerCase();
            if (group === 'Search' && !words.includes(byId('query').value.trim().toLowerCase())) return;
            html += `<button class="result" onclick="showProduct(wigs[${i}])">
                <img src="${photo(wig)}" alt=""><span>${wig.name}<small>${description(wig)}</small></span>
                <strong>${money(wig.price)}</strong></button>`;
        });
        if (!html && group === 'Wishlist') html = '<p>Open a look and select Save to wishlist to keep it here.</p>';
        byId('results').innerHTML = html || '<p>No matches. Try “wave” or “black”.</p>';
    }
    if (group === 'Search') {
        byId('query').oninput = display;
        byId('query').focus();
    }
    display();
}

function addToBag(i) {
    bag.push(wigs[i].id);
    saveShop();
    showBag();
}

function removeOne(i) {
    const position = bag.indexOf(wigs[i].id);
    if (position !== -1) bag.splice(position, 1);
    saveShop();
    showBag();
}

function showBag() {
    let html = '';
    let total = 0;
    wigs.forEach((wig, i) => {
        const quantity = bag.filter(id => id === wig.id).length;
        if (!quantity) return;
        total += quantity * wig.price;
        html += `<div class="result">
            <img src="${photo(wig)}" alt="">
            <div>${wig.name}<small>${wig.inches} inches</small>
                <button aria-label="Remove one ${wig.name}" onclick="removeOne(${i})">−</button>
                ${quantity}
                <button aria-label="Add one ${wig.name}" onclick="addToBag(${i})">+</button>
            </div>
            <strong>${money(wig.price * quantity)}</strong>
        </div>`;
    });
    openDrawer('Shopping bag', `
        ${html || '<p>Your bag is empty.</p>'}
        <p class="row">Subtotal <strong>${money(total)}</strong></p>
        <p class="note">This is a preview. Ordering and payment are unavailable.</p>
        <button class="primary" onclick="drawer.close()">Continue shopping</button>`);
}

function openGuide(topic) {
    const guides = {
        length: ['Choosing a length', 'Use a tape measure from the crown of your head down to where you want the ends to fall. Curls can sit higher than straight hair of the same stretched length.'],
        texture: ['Understanding textures', 'Choose Sleek Bob for a sharp edge or Honey Straight for a longer silhouette. Body Wave gives a soft bend. Deep Curl and Copper Curls have more volume.'],
        care: ['Caring for your wig', 'Check the fibre and care label first. Gently detangle from the ends upwards, keep the lace free from tension and store the wig on a stand.']
    };
    openDrawer(guides[topic][0], '<p>' + guides[topic][1] + '</p>');
}

// Use the full catalogue index even after sorting, searching or filtering the cards.
function productCard(wig, hearts) {
    const index = wigs.indexOf(wig);
    const heart = hearts ? `
        <button class="icon favourite" data-id="${wig.id}" aria-label="Save ${wig.name}"
                aria-pressed="${saved.includes(wig.id)}" onclick="saveLook(${index})">
            <svg><use href="#heart"/></svg>
        </button>` : '';
    return `<article class="product reveal">
        <button class="view" onclick="showProduct(wigs[${index}])">
            <span class="crop"><img loading="lazy" src="${photo(wig)}" alt=""></span>
            <span>${wig.name}</span>
            <small>${description(wig)}</small>
            <strong>${money(wig.price)}</strong>
        </button>
        ${heart}
    </article>`;
}

function updateHearts() {
    document.querySelectorAll('.favourite').forEach(button => {
        button.setAttribute('aria-pressed', saved.includes(button.dataset.id));
    });
}

if (byId('products')) {
    byId('products').innerHTML = featured.map(wig => productCard(wig, false)).join('');
}

// Reload saved items when Back restores an older copy of either page.
function syncShop() {
    saved = readIds('luxury-saved');
    bag = readIds('luxury-bag');
    refreshCounts();
    updateHearts();
}
window.addEventListener('pageshow', event => {
    if (event.persisted) syncShop();
});
window.addEventListener('storage', syncShop);
refreshCounts();
