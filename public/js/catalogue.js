// Search and filter the complete list, then show it eight cards at a time.
const grid = byId('catalogueGrid');
const search = byId('find');
const order = byId('order');
const more = byId('more');
const textures = document.querySelectorAll('#textures button');
const pageSize = 8;
let texture = 'All';
let matches = [];

function applyFilters() {
    const term = search.value.trim().toLowerCase();
    matches = wigs.filter(wig => {
        const words = wig.name + ' ' + wig.texture + ' ' + description(wig);
        const textureMatches = texture === 'All' || wig.texture === texture;
        return textureMatches && words.toLowerCase().includes(term);
    });

    // filter() returned a new array, so sorting it leaves the original order alone.
    if (order.value === 'low') matches.sort((a, b) => a.price - b.price);
    if (order.value === 'high') matches.sort((a, b) => b.price - a.price);
    if (order.value === 'featured') {
        matches.sort((a, b) => Number(featuredIds.includes(b.id)) - Number(featuredIds.includes(a.id)));
    }

    grid.innerHTML = '';
    byId('empty').hidden = matches.length !== 0;
    showNextBatch();
}

function showNextBatch() {
    const start = grid.children.length;
    const batch = matches.slice(start, start + pageSize);
    const html = batch.map(wig => productCard(wig, true)).join('');
    grid.insertAdjacentHTML('beforeend', html);
    const shown = grid.children.length;
    more.hidden = shown >= matches.length;
    const label = matches.length === 1 ? 'wig' : 'wigs';
    byId('count').textContent = more.hidden ? matches.length + ' ' + label
        : shown + ' of ' + matches.length + ' wigs';
    watchReveals();
    if (start > 0 && batch.length) grid.children[start].querySelector('button').focus();
}

function selectTexture(name) {
    texture = name;
    textures.forEach(button => button.setAttribute('aria-pressed', button.textContent === name));
    applyFilters();
}

textures.forEach(button => {
    button.onclick = () => selectTexture(button.textContent);
});
search.oninput = applyFilters;
order.onchange = applyFilters;
more.onclick = showNextBatch;
byId('reset').onclick = function () {
    search.value = '';
    order.value = 'featured';
    selectTexture('All');
    search.focus();
};

applyFilters();
